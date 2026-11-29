import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { dirname } from 'node:path';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { z } from 'zod';
import {
  providerEnvelope,
  providerEvent,
  providerMessage,
  providerSuppressions,
  type InboxQuery,
  type ProviderEnvelope,
} from '@st/shared/contracts/provider';
import {
  destination,
  disposition,
  fingerprint,
  deliveryStages,
  ProviderError,
  type Outcome,
} from './delivery.ts';
import { migrate } from './schema.ts';
const eventProjection = `SELECT e.id,e.message_id AS messageId,m.client_id AS clientId,e.at,e.status,e.reason,m.kind,m.recipient
 FROM events e JOIN messages m ON m.id=e.message_id`;
const projection = `SELECT m.id,m.client_id AS clientId,m.kind,m.recipient,m.destination,m.locale,m.subject,m.body,m.created_at AS at,
 (SELECT e.status FROM events e WHERE e.message_id=m.id AND e.at<=? ORDER BY e.at DESC,e.rowid DESC LIMIT 1) AS status FROM messages m`;
export class ProviderStore {
  readonly db: DatabaseSync;
  constructor(path: string) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    this.db = new DatabaseSync(path);
    migrate(this.db);
  }
  close() {
    this.db.close();
  }
  transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  submit(input: ProviderEnvelope) {
    return this.transaction(() => this.insert(input));
  }
  private insert(input: ProviderEnvelope, requested?: Outcome, bounceClass?: 'soft' | 'hard') {
    const hash = fingerprint(input);
    const retry = this.db
      .prepare('SELECT id,request_hash FROM messages WHERE client_id=?')
      .get(input.id);
    if (retry) {
      if (retry.request_hash !== hash)
        throw new ProviderError(
          409,
          'idempotency_conflict',
          'That message key already identifies different content.',
        );
      return { id: String(retry.id), created: false };
    }
    const id = 'msg_' + randomUUID(),
      at = new Date(input.at).toISOString();
    const to = destination(input.kind, input.recipient);
    const blocked = this.db
      .prepare('SELECT reason FROM suppressions WHERE destination=? AND at<=?')
      .get(to, at);
    const decision = disposition(input.kind, to);
    const outcome = blocked ? 'failed' : (requested ?? decision.outcome);
    const reason = blocked
      ? 'Suppressed after an earlier bounce.'
      : outcome === 'delivered'
        ? null
        : bounceClass === 'soft'
          ? 'The recipient mailbox is temporarily unavailable.'
          : (decision.reason ?? 'The destination rejected this delivery.');
    this.db
      .prepare(
        'INSERT INTO messages(id,client_id,request_hash,kind,recipient,destination,locale,subject,body,created_at,outcome,outcome_reason) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
      )
      .run(
        id,
        input.id,
        hash,
        input.kind,
        input.recipient,
        to,
        input.locale,
        input.subject ?? null,
        input.body,
        at,
        outcome,
        reason,
      );
    for (const step of this.writeStages(id, id, at, outcome, reason)) {
      if (step.status === 'bounced' && bounceClass !== 'soft')
        this.db
          .prepare(
            `INSERT INTO suppressions(destination,recipient,reason,at,message_id) VALUES(?,?,?,?,?)
        ON CONFLICT(destination) DO UPDATE SET recipient=excluded.recipient,reason=excluded.reason,at=excluded.at,message_id=excluded.message_id WHERE excluded.at<suppressions.at`,
          )
          .run(to, input.recipient, reason, step.at, id);
    }
    return { id, created: true };
  }
  retry(id: string, sourceEvent: string, at: Date) {
    return this.transaction(() => {
      const report = this.report(id, at),
        m = report.message;
      const previous = this.db
        .prepare('SELECT attempt,started_at FROM retries WHERE source_event=? AND message_id=?')
        .get(sourceEvent, m.id);
      if (previous)
        return {
          id: m.id,
          clientId: m.clientId,
          attempt: Number(previous.attempt),
          at: String(previous.started_at),
        };
      const last = report.events.at(-1);
      if (!last || last.id !== sourceEvent)
        throw new ProviderError(
          409,
          'stale_timeline',
          'The delivery timeline has changed. Refresh it before retrying.',
        );
      if (report.suppressed)
        throw new ProviderError(
          409,
          'recipient_suppressed',
          'This recipient is suppressed after a permanent bounce.',
        );
      if (last.status !== 'failed' && last.status !== 'bounced')
        throw new ProviderError(409, 'not_failed', 'Only a failed delivery can be retried.');
      const count = this.db
        .prepare('SELECT count(*) AS total FROM retries WHERE message_id=?')
        .get(m.id);
      const attempt = 2 + Number(count?.total ?? 0);
      const stamp = at.toISOString();
      this.db
        .prepare('INSERT INTO retries(source_event,message_id,started_at,attempt) VALUES(?,?,?,?)')
        .run(sourceEvent, m.id, stamp, attempt);
      // A temporary carrier refusal clears on an explicit retry. The same content and recipient are used.
      this.writeStages(m.id, m.id + '/attempt-' + attempt, stamp, 'delivered', null);
      return { id: m.id, clientId: m.clientId, attempt, at: stamp };
    });
  }
  private writeStages(
    messageId: string,
    attemptId: string,
    at: string,
    outcome: Outcome,
    reason: string | null,
  ) {
    const add = this.db.prepare(
      'INSERT INTO events(id,message_id,status,at,reason) VALUES(?,?,?,?,?)',
    );
    const callback = this.db.prepare('INSERT INTO callbacks(event_id,available_at) VALUES(?,?)');
    const stages = deliveryStages(attemptId, at, outcome, reason);
    for (const step of stages) {
      add.run(step.id, messageId, step.status, step.at, step.reason);
      callback.run(step.id, 0);
    }
    return stages;
  }
  importHistory(path: string) {
    if (!existsSync(path) || this.db.prepare('SELECT 1 FROM imports WHERE name=?').get('history'))
      return;
    const raw = z
      .array(
        z
          .object({
            outcome: z.enum(['delivered', 'bounced', 'failed']).optional(),
            bounceClass: z.enum(['soft', 'hard']).optional(),
          })
          .passthrough(),
      )
      .parse(JSON.parse(readFileSync(path, 'utf8')));
    const entries = raw
      .map((row) => ({
        entry: providerEnvelope.parse(row),
        outcome: row.outcome,
        bounceClass: row.bounceClass,
      }))
      .sort((a, b) => Date.parse(a.entry.at) - Date.parse(b.entry.at));
    this.transaction(() => {
      if (this.db.prepare('SELECT 1 FROM imports WHERE name=?').get('history')) return;
      for (const row of entries) this.insert(row.entry, row.outcome, row.bounceClass);
      this.db
        .prepare('INSERT INTO imports(name,imported_at) VALUES(?,?)')
        .run('history', new Date().toISOString());
    });
  }
  report(id: string, at: Date) {
    const time = at.toISOString();
    const row = this.db
      .prepare(projection + ' WHERE (m.id=? OR m.client_id=?) AND m.created_at<=?')
      .get(time, id, id, time);
    if (!row)
      throw new ProviderError(
        404,
        'missing_message',
        'This message is not in the inbox at that time.',
      );
    return {
      message: providerMessage.parse(row),
      suppressed: Boolean(
        this.db
          .prepare('SELECT 1 FROM suppressions WHERE destination=? AND at<=?')
          .get(row.destination, time),
      ),
      events: providerEvent
        .array()
        .parse(
          this.db
            .prepare(eventProjection + ' WHERE e.message_id=? AND e.at<=? ORDER BY e.at,e.rowid')
            .all(String(row.id), time),
        ),
    };
  }
  inbox(query: InboxQuery, at: Date) {
    const where = ['at<=?'];
    const args: string[] = [at.toISOString(), at.toISOString()];
    if (query.recipient) {
      where.push('recipient=? COLLATE NOCASE');
      args.push(query.recipient);
    }
    if (query.destination) {
      where.push('destination=?');
      args.push(query.destination);
    }
    if (query.kind) {
      where.push('kind=?');
      args.push(query.kind);
    }
    if (query.status) {
      where.push('status=?');
      args.push(query.status);
    }
    if (query.q) {
      where.push("instr(lower(recipient||' '||coalesce(subject,'')||' '||clientId),lower(?))>0");
      args.push(query.q);
    }
    const from = ' FROM (' + projection + ') WHERE ' + where.join(' AND ');
    const total = Number(this.db.prepare('SELECT count(*) AS total' + from).get(...args)?.total);
    const page = Math.min(query.page, Math.max(1, Math.ceil(total / query.pageSize)));
    const order = {
      newest: 'at DESC,id DESC',
      oldest: 'at ASC,id ASC',
      recipient: 'recipient COLLATE NOCASE ASC,at DESC,id DESC',
    }[query.sort ?? 'newest'];
    const rows = this.db
      .prepare('SELECT *' + from + ' ORDER BY ' + order + ' LIMIT ? OFFSET ?')
      .all(...args, query.pageSize, (page - 1) * query.pageSize);
    return { rows: providerMessage.array().parse(rows), total, page, pageSize: query.pageSize };
  }
  suppressions(at: Date) {
    return providerSuppressions.parse(
      this.db
        .prepare(
          'SELECT recipient,reason,at,message_id AS messageId FROM suppressions WHERE at<=? ORDER BY at DESC,recipient',
        )
        .all(at.toISOString()),
    );
  }
  claim(at: Date, limit = 25, messageId?: string, transportAt = at) {
    const t = transportAt.getTime(),
      lease = randomUUID();
    return this.transaction(() => {
      const rows = this.db
        .prepare(
          `SELECT c.event_id FROM callbacks c JOIN events e ON e.id=c.event_id WHERE c.acknowledged_at IS NULL AND c.available_at<=? AND c.lease_until<=? AND e.at<=?
        AND (? IS NULL OR e.message_id=?) ORDER BY e.at,c.event_id LIMIT ?`,
        )
        .all(t, t, at.toISOString(), messageId ?? null, messageId ?? null, limit);
      return rows.map((row) => {
        const id = String(row.event_id);
        this.db
          .prepare(
            'UPDATE callbacks SET lease=?,lease_until=?,attempts=attempts+1 WHERE event_id=?',
          )
          .run(lease, t + 60000, id);
        this.db
          .prepare(
            'INSERT INTO callback_attempts(event_id,number,started_at) SELECT event_id,attempts,? FROM callbacks WHERE event_id=?',
          )
          .run(t, id);
        return {
          lease,
          event: providerEvent.parse(this.db.prepare(eventProjection + ' WHERE e.id=?').get(id)),
        };
      });
    });
  }
  finish(id: string, lease: string, at: Date, error?: string, code?: number, retryAfter?: number) {
    this.transaction(() => {
      const row = this.db
        .prepare('SELECT attempts FROM callbacks WHERE event_id=? AND lease=?')
        .get(id, lease);
      if (!row) return;
      const attempts = Number(row.attempts);
      const policyDelay = 1000 * 2 ** Math.min(12, attempts);
      const next = error ? +at + Math.min(3600000, Math.max(policyDelay, retryAfter ?? 0)) : null;
      const message = error?.slice(0, 400) ?? null;
      this.db
        .prepare(
          'UPDATE callback_attempts SET finished_at=?,status_code=?,next_attempt_at=?,error=? WHERE event_id=? AND number=?',
        )
        .run(+at, code ?? null, next, message, id, attempts);
      this.db
        .prepare(
          'UPDATE callbacks SET available_at=?,acknowledged_at=?,lease=NULL,lease_until=0,last_error=? WHERE event_id=? AND lease=?',
        )
        .run(next ?? +at, error ? null : +at, message, id, lease);
    });
  }
  callbackHistory(id: string, at: Date) {
    return this.db
      .prepare(
        `SELECT e.status,e.id AS eventId,h.number,h.started_at AS startedAt,h.finished_at AS finishedAt,
      h.status_code AS code,h.next_attempt_at AS nextAt,h.error
      FROM callback_attempts h JOIN events e ON e.id=h.event_id
      WHERE e.message_id=? AND e.at<=? AND h.started_at<=?
      ORDER BY h.started_at DESC,h.number DESC,e.at DESC LIMIT 100`,
      )
      .all(id, at.toISOString(), +at);
  }
  callbacks(id: string) {
    return this.db
      .prepare(
        `SELECT e.status,e.at,c.attempts,c.available_at AS availableAt,c.acknowledged_at AS acknowledgedAt,c.last_error AS lastError
      FROM callbacks c JOIN events e ON e.id=c.event_id WHERE e.message_id=? ORDER BY e.at`,
      )
      .all(id);
  }
}
