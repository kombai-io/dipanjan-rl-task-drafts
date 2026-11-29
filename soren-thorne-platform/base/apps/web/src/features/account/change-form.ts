import {
  type CollectionOption,
  type ReservationChange,
} from '@st/shared/contracts/customer-reservation';

export type InputStatus = { when?: 'selectWhen' | 'sameWhen'; lineIds?: 'selectLines' | 'keepOne' };
type Result = { ok: true; value: ReservationChange } | { ok: false; errors: InputStatus };

export function validateEdit(
  action: ReservationChange['action'],
  when: CollectionOption | undefined,
  current: string,
  selected: string[],
  active: number,
): Result {
  if (action === 'when') {
    if (!when) return { ok: false, errors: { when: 'selectWhen' } };
    if (when === current) return { ok: false, errors: { when: 'sameWhen' } };
    return { ok: true, value: { action, when } };
  }
  if (!selected.length) return { ok: false, errors: { lineIds: 'selectLines' } };
  if (selected.length >= active) return { ok: false, errors: { lineIds: 'keepOne' } };
  return { ok: true, value: { action, lineIds: selected } };
}
