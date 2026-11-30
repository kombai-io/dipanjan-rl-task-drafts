import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
export const shopRoot = resolve(import.meta.dirname, '..');
export function fixture(path: string): unknown {
  const source = readFileSync(resolve(shopRoot, path), 'utf8');
  try {
    return JSON.parse(source);
  } catch {
    throw new Error(path + ' contains invalid JSON.');
  }
}
export function check(condition: unknown, location: string, message: string): asserts condition {
  if (!condition) throw new Error(location + ' · ' + message);
}
export function keyed<T>(records: T[], id: (row: T) => string, label: string) {
  const entries = new Map<string, T>();
  for (const row of records) {
    const key = id(row);
    check(!entries.has(key), label, 'Duplicate reference ' + key);
    entries.set(key, row);
  }
  return entries;
}
