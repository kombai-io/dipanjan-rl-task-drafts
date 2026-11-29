import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Input, Select, Table, Textarea } from '@st/ui';
import { deskReceive } from '@st/shared/contracts/desk-operations';
import {
  managerReceiptVariance,
  type Delivery,
  type ReceiveDelivery,
} from '@st/shared/contracts/vendor-retail';
import { deskDataKey, deskPathKey, pieceName, useCatalog, useDeskData } from '../../desk-data.ts';
import {
  ConfirmAction,
  DeskDate,
  DeskTime,
  FactsPanel,
  PageHead,
  RequestFeedback,
  StatusPill,
} from '../../DeskParts.tsx';
import { EmptyDesk, useDeskParams } from '../../DeskLists.tsx';
import type { Staff } from '../../api.ts';
import { routes } from '../../routes.ts';
import {
  CounterNotice,
  CounterTable,
  deskNumber,
  errorsFor,
  FormProblem,
  serverFields,
  useCounterPage,
  useCounterWrite,
  type FieldErrors,
} from '../operations/CounterViews.tsx';

const root = '/api/desk/deliveries';
const historyMessage = 'Could not load the receipt history.';

export function DeliveriesPage({ at }: { at: Date }) {
  const { params } = useDeskParams();
  const status = params.get('status') === 'received' ? 'received' : 'expected';
  const list = useCounterPage<Delivery>(
    root,
    at,
    'Could not load deliveries.',
    { status },
    status === 'received' ? 'receivedAt' : 'expectedAt',
    status === 'received' ? 'desc' : 'asc',
  );

  return (
    <>
      <PageHead title="Deliveries" />
      <p className="micro">Red Hook</p>
      <CounterTable
        label={status === 'received' ? 'Received deliveries' : 'Expected deliveries'}
        loading="Loading deliveries…"
        list={list}
        getKey={(row) => row.id}
        empty={
          status === 'received'
            ? 'No deliveries have been received at the counter.'
            : 'No deliveries are expected at the counter.'
        }
        action={
          <Button
            variant="outline"
            onClick={() =>
              list.update({ status: status === 'received' ? null : 'received', page: null })
            }
          >
            {status === 'received' ? 'View expected deliveries' : 'View received deliveries'}
          </Button>
        }
        columns={[
          {
            key: 'po',
            label: 'Purchase order',
            cell: (row) => (
              <Link
                className="link-under"
                data-desk-row
                to={routes.url('delivery', { id: row.id })}
              >
                {row.po}
              </Link>
            ),
          },
          { key: 'brand', label: 'Brand', cell: (row) => row.brand },
          {
            key: 'expectedAt',
            label: 'Expected date',
            cell: (row) => <DeskDate day={row.expectedAt} />,
          },
          {
            key: 'receivedAt',
            label: 'Received',
            cell: (row) => (row.receivedAt ? <DeskTime at={row.receivedAt} /> : '—'),
          },
          { key: 'lines', label: 'Lines', cell: (row) => row.lines.length, num: true },
        ]}
      >
        <Select
          label="Delivery status"
          value={status}
          onChange={(event) => list.update({ status: event.target.value, page: null })}
        >
          <option value="expected">Expected</option>
          <option value="received">Received</option>
        </Select>
      </CounterTable>
    </>
  );
}

type Activity = { id: number; action: string; at: string; staffName: string | null };
type DeliveryFields = { received: string; damaged: string; note: string };
type ReceiptInput = ReceiveDelivery['lines'];

export function DeliveryPage({ at, id, user }: { at: Date; id: string; user: Staff }) {
  const path = root + '/' + encodeURIComponent(id);
  const message = 'Could not load this delivery.';
  const delivery = useDeskData<Delivery>(path, at, message);
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const client = useQueryClient();
  const [posted, setPosted] = useState(false);

  return (
    <>
      <PageHead
        title={delivery.data ? delivery.data.po + ' · ' + delivery.data.brand : 'Delivery'}
        back={{ to: routes.url('deliveries'), label: 'Back to deliveries' }}
      />
      <RequestFeedback
        pending={delivery.isPending}
        error={delivery.error}
        retry={delivery.refetch}
        label="Loading purchase order…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {delivery.data && (
        <>
          <FactsPanel
            facts={[
              ['Shop', 'Red Hook'],
              ['Brand', delivery.data.brand],
              ['Expected', <DeskDate key="expected" day={delivery.data.expectedAt} />],
              [
                'Status',
                <StatusPill key="status">
                  {delivery.data.receivedAt ? 'Received' : 'Expected'}
                </StatusPill>,
              ],
            ]}
          />
          {posted && <CounterNotice>Receipt posted at Red Hook.</CounterNotice>}
          {delivery.data.receivedAt ? (
            <ReceivedOrder row={delivery.data} names={names} at={at} path={path} />
          ) : (
            <ReceiptForm
              row={delivery.data}
              names={names}
              path={path}
              user={user}
              onPosted={(after) => {
                client.setQueryData(deskPathKey(path, at, message), after);
                setPosted(true);
                void client.invalidateQueries({ queryKey: deskDataKey });
              }}
            />
          )}
        </>
      )}
    </>
  );
}

function ReceivedOrder({
  row,
  names,
  at,
  path,
}: {
  row: Delivery;
  names: ReadonlyMap<string, string>;
  at: Date;
  path: string;
}) {
  const list = useCounterPage<Activity>(
    path + '/activity',
    at,
    historyMessage,
    {},
    'at',
    'desc',
    true,
    'activity',
  );
  return (
    <>
      <section className="desk-section desk-results" aria-labelledby="received-order">
        <h2 id="received-order" className="h-section">
          Received pieces
        </h2>
        <p>
          Received <DeskTime at={row.receivedAt!} />{' '}
          {row.receivedVia === 'till' ? 'on the till' : 'at the desk'}.
        </p>
        <div className="desk-table-scroll">
          <Table caption="Received pieces" density="compact" className="desk-table">
            <thead>
              <tr>
                {['Piece', 'Size', 'Expected', 'Received', 'Damaged', 'Note'].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className={
                      ['Expected', 'Received', 'Damaged'].includes(label) ? 'num' : undefined
                    }
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {row.lines.map((line) => (
                <tr key={line.id}>
                  <th scope="row">{pieceName(line.slug, names)}</th>
                  <td>{line.size}</td>
                  <td className="num">{line.expected}</td>
                  <td className="num">{line.received}</td>
                  <td className="num">{line.damaged}</td>
                  <td>{line.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </section>
      <section className="desk-section" aria-labelledby="receipt-activity">
        <h2 id="receipt-activity" className="h-section">
          Receipt activity
        </h2>
        <CounterTable
          label="Receipt activity"
          loading="Loading receipt activity…"
          list={list}
          getKey={(entry) => String(entry.id)}
          empty="No staff activity was recorded for this receipt."
          action={
            <Link className="link-under" to={routes.url('deliveries')}>
              Open deliveries
            </Link>
          }
          columns={[
            { key: 'at', label: 'When', cell: (entry) => <DeskTime at={entry.at} /> },
            { key: 'staff', label: 'Staff', cell: (entry) => entry.staffName ?? 'Shop system' },
          ]}
        />
      </section>
    </>
  );
}

function ReceiptForm({
  row,
  names,
  path,
  user,
  onPosted,
}: {
  row: Delivery;
  names: ReadonlyMap<string, string>;
  path: string;
  user: Staff;
  onPosted: (row: Delivery) => void;
}) {
  const [draft, setDraft] = useState<Record<string, DeliveryFields>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [approved, setApproved] = useState<ReceiptInput>();
  const [saving, setSaving] = useState(false);
  const write = useCounterWrite();
  const mutation = useMutation({
    mutationFn: (lines: ReceiptInput) =>
      write<Delivery>(path + '/receive', { lines }, 'Could not post the receipt.', {
        repeatSafe: true,
      }),
    onMutate: () => setSaving(true),
    onError: (error) => {
      setErrors((previous) => ({ ...previous, ...serverFields(error) }));
      setSaving(false);
    },
    onSuccess: onPosted,
  });

  function values(id: string) {
    return draft[id] ?? { received: '', damaged: '0', note: '' };
  }
  function change(id: string, field: keyof DeliveryFields, value: string) {
    setDraft((previous) => ({ ...previous, [id]: { ...values(id), [field]: value } }));
    mutation.reset();
  }
  function fillExpected() {
    setDraft((previous) =>
      Object.fromEntries(
        row.lines.map((line) => [
          line.id,
          {
            ...(previous[line.id] ?? values(line.id)),
            received: String(line.expected),
            damaged: '0',
          },
        ]),
      ),
    );
    setErrors({});
    mutation.reset();
  }
  function payload() {
    return row.lines.map((line) => {
      const field = values(line.id);
      return {
        lineId: line.id,
        received: deskNumber(field.received),
        damaged: deskNumber(field.damaged),
        note: field.note,
      };
    });
  }
  function validate() {
    const lines = payload();
    const parsed = deskReceive.safeParse({ key: 'draft', lines });
    const errors = parsed.success ? {} : errorsFor(parsed.error);
    for (const [index, line] of lines.entries()) {
      if (!Number.isFinite(line.received))
        errors['lines.' + index + '.received'] = 'Enter the quantity received.';
      if (!Number.isFinite(line.damaged))
        errors['lines.' + index + '.damaged'] = 'Enter the damaged quantity.';
      if (line.damaged > line.received)
        errors['lines.' + index + '.damaged'] = 'Damage cannot exceed the quantity received.';
      if (
        Number.isFinite(line.received) &&
        (line.damaged > 0 || line.received !== row.lines[index].expected) &&
        !line.note.trim()
      ) {
        errors['lines.' + index + '.note'] = 'Add a note about the variance.';
      }
    }
    setErrors(errors);
    return Object.keys(errors).length ? undefined : lines;
  }
  const managerNeeded = payload().some(
    (line, index) =>
      Math.max(Math.abs(line.received - row.lines[index].expected), line.damaged) >
      managerReceiptVariance,
  );
  const blocked = managerNeeded && user.role !== 'manager';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = validate();
    if (lines && !blocked) setApproved(lines);
  }
  return (
    <section className="desk-section desk-results" aria-labelledby="receive-pieces">
      <h2 id="receive-pieces" className="h-section">
        Receive pieces
      </h2>
      {saving && <p role="status">Posting this delivery to Red Hook…</p>}
      <form className="desk-table-form" onSubmit={submit} noValidate>
        <div className="desk-form-row desk-list-tools">
          <Button variant="outline" disabled={mutation.isPending} onClick={fillExpected}>
            Fill as expected
          </Button>
          <p className="desk-hint">Sets each line’s received quantity to the quantity expected.</p>
        </div>
        <div className="desk-table-scroll">
          <Table
            caption="Pieces to receive"
            density="compact"
            className="desk-table desk-entry-table desk-receive-table"
          >
            <thead>
              <tr>
                <th scope="col">Piece</th>
                <th scope="col">Size</th>
                <th scope="col" className="num">
                  Expected
                </th>
                <th scope="col">Received</th>
                <th scope="col">Damaged</th>
                <th scope="col">Note</th>
              </tr>
            </thead>
            <tbody>
              {row.lines.map((line, index) => {
                const field = values(line.id);
                const difference = deskNumber(field.received) - line.expected;
                const name = pieceName(line.slug, names) + ' · ' + line.size;
                const changed = Number.isFinite(difference) && difference !== 0;
                const damaged = deskNumber(field.damaged) > 0;
                const noteError = errors['lines.' + index + '.note'];
                return (
                  <tr key={line.id}>
                    <th scope="row">{pieceName(line.slug, names)}</th>
                    <td>{line.size}</td>
                    <td className="num">
                      {line.expected}
                      {(changed || damaged) && (
                        <span className="desk-variance desk-hint">
                          {changed && (difference > 0 ? 'Over ' : 'Short ') + Math.abs(difference)}
                          {changed && damaged && ' · '}
                          {damaged && 'Damaged'}
                        </span>
                      )}
                    </td>
                    <td>
                      <Input
                        label={'Received quantity · ' + name}
                        type="number"
                        min={0}
                        max={10000}
                        disabled={mutation.isPending}
                        value={field.received}
                        onChange={(event) => change(line.id, 'received', event.target.value)}
                        onBlur={validate}
                        error={errors['lines.' + index + '.received']}
                      />
                    </td>
                    <td>
                      <Input
                        label={'Damaged quantity · ' + name}
                        type="number"
                        min={0}
                        max={10000}
                        disabled={mutation.isPending}
                        value={field.damaged}
                        onChange={(event) => change(line.id, 'damaged', event.target.value)}
                        onBlur={validate}
                        error={errors['lines.' + index + '.damaged']}
                      />
                    </td>
                    <td>
                      {changed || damaged || field.note || noteError ? (
                        <Textarea
                          label={'Variance note · ' + name}
                          value={field.note}
                          rows={1}
                          maxLength={1000}
                          disabled={mutation.isPending}
                          onChange={(event) => change(line.id, 'note', event.target.value)}
                          onBlur={validate}
                          error={noteError}
                        />
                      ) : (
                        <span className="desk-hint">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
        <div className="desk-form-row desk-actions">
          <Button
            type="submit"
            disabled={blocked || mutation.isPending}
            aria-describedby={blocked ? 'receipt-manager' : undefined}
          >
            {mutation.isPending ? 'Posting receipt…' : 'Review receipt'}
          </Button>
          {blocked && (
            <p id="receipt-manager" className="desk-hint">
              A manager must post this delivery because a variance exceeds two units.
            </p>
          )}
          <FormProblem fields={errors} error={mutation.error} />
        </div>
      </form>
      {approved && (
        <ConfirmAction
          title="Post this receipt?"
          confirm="Post receipt"
          onClose={() => setApproved(undefined)}
          onConfirm={() => {
            const lines = approved;
            setApproved(undefined);
            mutation.mutate(lines);
          }}
        >
          The sellable pieces on this receipt will join Red Hook’s stock.
        </ConfirmAction>
      )}
    </section>
  );
}
