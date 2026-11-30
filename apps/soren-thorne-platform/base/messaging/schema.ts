import type { DatabaseSync } from 'node:sqlite';
export function migrate(db: DatabaseSync) {
  db.exec(`PRAGMA foreign_keys=ON;
  PRAGMA journal_mode=WAL;
  PRAGMA busy_timeout=5000;
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY, client_id TEXT NOT NULL UNIQUE, request_hash TEXT NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('email','text')), recipient TEXT NOT NULL, destination TEXT NOT NULL,
    locale TEXT NOT NULL,subject TEXT,body TEXT NOT NULL, created_at TEXT NOT NULL,
    outcome TEXT NOT NULL CHECK(outcome IN ('delivered','bounced','failed')), outcome_reason TEXT
  );
  CREATE INDEX IF NOT EXISTS messages_destination ON messages(destination,created_at DESC,id);
  CREATE INDEX IF NOT EXISTS messages_by_time ON messages(created_at DESC,id);
  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY, message_id TEXT NOT NULL REFERENCES messages(id), status TEXT NOT NULL,
    at TEXT NOT NULL, reason TEXT
  );
  CREATE INDEX IF NOT EXISTS events_as_of ON events(message_id,at DESC);
  CREATE TABLE IF NOT EXISTS suppressions (
    destination TEXT PRIMARY KEY, recipient TEXT NOT NULL, at TEXT NOT NULL,
    reason TEXT NOT NULL, message_id TEXT NOT NULL REFERENCES messages(id)
  );
  CREATE TABLE IF NOT EXISTS callbacks (
    event_id TEXT PRIMARY KEY REFERENCES events(id), attempts INTEGER NOT NULL DEFAULT 0,
    available_at INTEGER NOT NULL, lease_until INTEGER NOT NULL DEFAULT 0, lease TEXT,
    acknowledged_at INTEGER, last_error TEXT
  );
  CREATE INDEX IF NOT EXISTS callbacks_pending ON callbacks(acknowledged_at,available_at);
  UPDATE callbacks SET available_at=0 WHERE attempts=0 AND available_at<>0;
  CREATE TABLE IF NOT EXISTS callback_attempts (
    event_id TEXT NOT NULL REFERENCES events(id),number INTEGER NOT NULL,
    started_at INTEGER NOT NULL,finished_at INTEGER,status_code INTEGER,
    next_attempt_at INTEGER,error TEXT,
    PRIMARY KEY(event_id,number)
  );
  CREATE TABLE IF NOT EXISTS imports (name TEXT PRIMARY KEY, imported_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS retries (
    source_event TEXT PRIMARY KEY REFERENCES events(id), message_id TEXT NOT NULL REFERENCES messages(id),
    started_at TEXT NOT NULL, attempt INTEGER NOT NULL, UNIQUE(message_id,attempt)
  );
  `);
  // Early inbox databases kept one event per status. Keep their receipts and callback leases on upgrade.
  const previous = db
    .prepare("SELECT sql FROM sqlite_schema WHERE type='table' AND name='events'")
    .get();
  if (/UNIQUE\s*\(\s*message_id\s*,\s*status\s*\)/i.test(String(previous?.sql))) {
    db.exec('PRAGMA foreign_keys=OFF; BEGIN IMMEDIATE');
    try {
      db.exec(`CREATE TABLE new_events (id TEXT PRIMARY KEY,message_id TEXT NOT NULL REFERENCES messages(id),status TEXT NOT NULL,at TEXT NOT NULL,reason TEXT);
      INSERT INTO new_events SELECT id,message_id,status,at,reason FROM events;
      DROP TABLE events;
      ALTER TABLE new_events RENAME TO events;
      CREATE INDEX events_as_of ON events(message_id,at DESC);`);
      if (db.prepare('PRAGMA foreign_key_check').all().length)
        throw new Error('Delivery history references could not be preserved.');
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    } finally {
      db.exec('PRAGMA foreign_keys=ON');
    }
  }
}
