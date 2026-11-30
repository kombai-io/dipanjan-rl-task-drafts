import { Input, Select } from '@st/ui';
import { useDeskData } from '../../desk-data.ts';
import type { FieldErrors } from './CounterViews.tsx';
type Owner = { email: string; name: string };
export function useOwners(at: Date) {
  return useDeskData<Owner[]>(
    '/api/desk/issues/owners',
    at,
    'Could not find the staff assigned to this shop.',
  );
}
export function OwnerDates({
  owners,
  ownerEmail,
  due,
  fields,
  validate,
  onOwner,
  onDue,
}: {
  owners: Owner[];
  ownerEmail: string;
  due: string;
  fields: FieldErrors;
  validate: () => unknown;
  onOwner: (email: string) => void;
  onDue: (day: string) => void;
}) {
  return (
    <div className="desk-field-pair">
      <Select
        label="Assigned to"
        value={ownerEmail}
        error={fields.ownerEmail}
        onBlur={validate}
        onChange={(event) => onOwner(event.target.value)}
      >
        <option value="">Choose a staff member</option>
        {owners.map((row) => (
          <option key={row.email} value={row.email}>
            {row.name}
          </option>
        ))}
      </Select>
      <Input
        label="Due date"
        type="date"
        value={due}
        error={fields.dueOn}
        onBlur={validate}
        onChange={(event) => onDue(event.target.value)}
      />
    </div>
  );
}
