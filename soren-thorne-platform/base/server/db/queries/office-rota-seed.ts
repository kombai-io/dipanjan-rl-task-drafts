import type { Transaction } from './audit.ts';
import { staff } from '../schema.ts';
import { officeEditions } from '../office-schema.ts';
import { templates, type Shift } from '@st/shared/contracts/office-rota';
export async function seedRota(tx: Transaction) {
  const team = await tx.select().from(staff).orderBy(staff.email);
  const shifts: (typeof officeEditions.$inferInsert)[] = [];
  for (const shop of ['red-hook', 'fort-greene', 'greenpoint'] as const) {
    const members = team.filter((m) => m.shopId === shop);
    const manager = members.find((m) => m.role === 'manager')!.email;
    for (let week = 0; week < 11; week++)
      for (let day = 1; day <= 6; day++) {
        const date = new Date(Date.UTC(2026, 9, 5 + week * 7 + day, 12)).toISOString().slice(0, 10);
        const person = members[(week + day) % members.length],
          template =
            day === 6
              ? { start: '12:00', end: '18:00', label: 'Sunday floor' }
              : day % 2
                ? templates.floor
                : templates.opening;
        const id = shop + '-' + date;
        const value: Shift = {
          id,
          date,
          shop,
          email: person.email,
          role: template.label,
          start: template.start,
          end: template.end,
          cover: null,
        };
        const at = new Date(Date.UTC(2026, 8, 25 + week * 7, 15));
        shifts.push({
          domain: 'shift',
          recordId: id,
          version: 1,
          action: 'schedule',
          actor: manager,
          at,
          value,
        });
        if (day === 4 && [2, 6, 9].includes(week)) {
          const substitute = members[(week + day + 1) % members.length].email;
          const cover = {
            substitute,
            note:
              week === 6
                ? 'Could someone take my Friday opening shift?'
                : 'Requested a shift swap for an appointment.',
            requestedBy: person.email,
            state: 'requested' as const,
          };
          shifts.push({
            domain: 'shift',
            recordId: id,
            version: 2,
            action: 'cover',
            actor: person.email,
            at: new Date(+at + 2 * 86400000),
            value: { ...value, cover },
          });
          if (week !== 6)
            shifts.push({
              domain: 'shift',
              recordId: id,
              version: 3,
              action: 'approve',
              actor: manager,
              at: new Date(+at + 4 * 86400000),
              value: {
                ...value,
                email: substitute,
                cover: { ...cover, state: 'approved', decisionBy: manager },
              },
            });
        }
      }
  }
  await tx.insert(officeEditions).values(shifts).onConflictDoNothing();
}
