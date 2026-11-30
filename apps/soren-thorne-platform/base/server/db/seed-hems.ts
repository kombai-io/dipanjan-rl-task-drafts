import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hemTicket, type HemTicket } from '@st/shared/contracts/hems';
import { messagesForHem } from '../notifications/index.ts';
import { serverRoot } from './index.ts';
import { hemTickets, messageDeliveries } from './schema.ts';
import { recordAudit, type Transaction } from './queries/audit.ts';
import { atTicket } from './queries/hems.ts';

const date = (stamp: string | null) => (stamp ? new Date(stamp) : null);

export async function seedHems(tx: Transaction) {
  const path = join(serverRoot, 'db', 'seed', 'hem-tickets.json');
  const tickets = hemTicket.array().parse(JSON.parse(await readFile(path, 'utf8')));
  for (const ticket of tickets) {
    const [record] = await tx
      .insert(hemTickets)
      .values({
        ...ticket,
        takenAt: new Date(ticket.takenAt),
        outAt: date(ticket.outAt),
        backAt: date(ticket.backAt),
        readyAt: date(ticket.readyAt),
        collectedAt: date(ticket.collectedAt),
      })
      .onConflictDoNothing()
      .returning();
    if (!record) continue;
    let before: HemTicket | null = null;
    for (const mark of ['taken', 'out', 'back', 'ready', 'collected'] as const) {
      const at = record[`${mark}At`];
      const actor = record[`${mark}By`];
      if (at && actor) {
        const after = atTicket(record, at);
        await recordAudit(tx, {
          actor,
          action: after.status,
          entity: 'hem',
          entityId: ticket.ref,
          at,
          before,
          after,
        });
        before = after;
      }
    }
    for (const message of messagesForHem(ticket)) {
      await tx.insert(messageDeliveries).values({
        ...message,
        id: ticket.ref + '/' + message.name,
        sentAt: message.sendAt,
        recipient: ticket.phone,
        locale: ticket.locale,
        ref: ticket.ref,
      });
    }
  }
}
