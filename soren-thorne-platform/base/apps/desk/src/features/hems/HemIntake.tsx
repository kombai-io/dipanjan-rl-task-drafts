import { DeskRequestError, writeDesk } from '../../api.ts';
import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select, Textarea } from '@st/ui';
import { useQueryClient } from '@tanstack/react-query';
import { hemIntake, hemPhoneQuery, type HemTicket } from '@st/shared/contracts/hems';
import {
  DeskDate,
  DeskSkeleton,
  PageHead,
  RequestFeedback,
  shortDateLabel,
} from '../../DeskParts.tsx';
import { EmptyDesk } from '../../DeskLists.tsx';
import { deskDataKey, useDeskData } from '../../desk-data.ts';
import { hemApi, hemPath, type PurchaseLookup } from './hem-data.ts';

const emptyForm = {
  purchaseId: '',
  size: '',
  slug: '',
  inseam: '',
  unit: 'cm',
  pinnedNote: '',
  notes: '',
  contactPhone: '',
};

export function HemIntake({ at }: { at: Date }) {
  const [phone, setPhone] = useState('');
  const [lookedUp, setLookedUp] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const cache = useQueryClient();
  const options = useDeskData<PurchaseLookup>(
    hemApi + '/purchases?phone=' + encodeURIComponent(lookedUp),
    at,
    'Could not load receipts for this mobile.',
    Boolean(lookedUp),
  );
  const input = { ...form, phone: lookedUp, inseam: Number(form.inseam) };
  const issues = () => {
    const parsed = hemIntake.safeParse(input);
    return parsed.success
      ? {}
      : Object.fromEntries(parsed.error.issues.map((issue) => [issue.path[0], issue.message]));
  };
  function checkPhone() {
    const valid = hemPhoneQuery.safeParse({ phone }).success;
    setPhoneError(valid ? '' : 'Enter a complete US mobile number.');
    return valid;
  }
  function search(event: FormEvent) {
    event.preventDefault();
    if (!checkPhone()) return;
    setLookedUp(phone.trim());
    setForm({ ...emptyForm, contactPhone: phone.trim() });
    setError('');
    setFields({});
  }
  function field(key: keyof typeof emptyForm) {
    return {
      value: form[key],
      error: fields[key],
      disabled: saving,
      onChange: (event: { target: { value: string } }) =>
        setForm((current) => ({ ...current, [key]: event.target.value })),
      onBlur: () => setFields((current) => ({ ...current, [key]: issues()[key] ?? '' })),
    };
  }
  const chosen = options.data?.items.find(
    (row) => row.purchaseId === form.purchaseId && row.slug === form.slug && row.size === form.size,
  );
  async function save(event: FormEvent) {
    event.preventDefault();
    const validation = issues();
    if (Object.keys(validation).length || !chosen?.eligible) {
      setFields(validation);
      setError('Check the marked fields before taking in this pair.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const ticket = await writeDesk<HemTicket>(hemApi, at, 'Could not save the intake.', input);
      await cache.invalidateQueries({ queryKey: deskDataKey });
      void navigate(hemPath + '/' + ticket.ref, { state: { notice: 'Pair taken in.' } });
    } catch (problem) {
      setFields(problem instanceof DeskRequestError ? (problem.fields ?? {}) : {});
      setError(problem instanceof Error ? problem.message : 'Could not take in this pair.');
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageHead title="Take in a pair" back={{ to: hemPath, label: 'Back to hem tickets' }} />
      <form onSubmit={search} className="hem-controls" noValidate>
        {phoneError && <p role="alert">Check the mobile number before looking up receipts.</p>}
        <Input
          label="Receipt mobile"
          type="tel"
          required
          maxLength={40}
          value={phone}
          error={phoneError}
          onBlur={checkPhone}
          onChange={(event) => {
            setPhone(event.target.value);
            setLookedUp('');
          }}
        />
        <Button type="submit" disabled={options.isFetching || saving}>
          Find purchases
        </Button>
      </form>
      {lookedUp && (
        <>
          {options.isPending && <DeskSkeleton label="Finding purchases…" />}
          <RequestFeedback error={options.error} retry={options.refetch} label="Receipts" />
          {options.data &&
            (!options.data.customer || !options.data.items.length ? (
              <EmptyDesk
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setLookedUp('');
                      document.querySelector<HTMLInputElement>('input[type=tel]')?.focus();
                    }}
                  >
                    Check another mobile
                  </Button>
                }
              >
                No purchase linked to this customer was found.
              </EmptyDesk>
            ) : (
              <form className="hem-intake" noValidate onSubmit={(event) => void save(event)}>
                <h2>Receipts for {options.data.customer.name}</h2>
                {error && (
                  <div role="alert">
                    <p>{error}</p>
                    <ul>
                      {Object.entries(fields)
                        .filter(([, value]) => value)
                        .map(([key, value]) => (
                          <li key={key}>{value}</li>
                        ))}
                    </ul>
                  </div>
                )}
                <Select
                  label="Purchase line"
                  required
                  value={chosen ? options.data.items.indexOf(chosen) : ''}
                  error={fields.purchaseId}
                  onBlur={() =>
                    !chosen &&
                    setFields((current) => ({
                      ...current,
                      purchaseId: 'Choose the pair on the receipt.',
                    }))
                  }
                  onChange={(event) => {
                    const row = event.target.value
                      ? options.data.items[Number(event.target.value)]
                      : undefined;
                    setForm((current) => ({
                      ...current,
                      purchaseId: row?.purchaseId ?? '',
                      slug: row?.slug ?? '',
                      size: row?.size ?? '',
                    }));
                    setFields((current) => ({ ...current, purchaseId: '' }));
                  }}
                >
                  <option value="">Choose a purchase line</option>
                  {options.data.items.map((row, index) => (
                    <option key={row.purchaseId + '/' + index} value={index}>
                      {row.purchaseId} · {row.name} · {row.size} ·{' '}
                      {shortDateLabel(new Date(row.at))}
                    </option>
                  ))}
                </Select>
                {chosen && !chosen.eligible && (
                  <p role="status">
                    Other alterations we can recommend someone for, but we don’t do them.
                  </p>
                )}
                <div className="desk-field-pair">
                  <Input
                    label="Finished inseam"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="150"
                    required
                    {...field('inseam')}
                  />
                  <Select label="Inseam unit" {...field('unit')}>
                    <option value="cm">Centimetres</option>
                    <option value="in">Inches</option>
                  </Select>
                </div>
                <Textarea label="Pinned length" maxLength={500} required {...field('pinnedNote')} />
                <Input label="Contact mobile" type="tel" required {...field('contactPhone')} />
                <Textarea label="Handoff notes" maxLength={2000} {...field('notes')} />
                <p className="desk-hint">
                  Promised for <DeskDate day={options.data.promisedDate} />
                </p>
                <Button type="submit" disabled={saving || (chosen && !chosen.eligible)}>
                  {saving ? 'Taking in…' : 'Take in pair'}
                </Button>
              </form>
            ))}
        </>
      )}
    </>
  );
}
