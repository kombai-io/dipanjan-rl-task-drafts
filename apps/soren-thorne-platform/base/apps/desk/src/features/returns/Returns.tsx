import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Combobox, Button, Input, Select, Stepper, Table, Textarea } from '@st/ui';
import { deskPostReturn } from '@st/shared/contracts/desk-operations';
import {
  type PurchaseDetail,
  type ReturnInput,
  type ReturnRecord,
  managerReturnCents,
} from '@st/shared/contracts/vendor-retail';
import type { Staff } from '../../api.ts';
import {
  ConfirmAction,
  DeskTime,
  FactsPanel,
  PageHead,
  PrintButton,
  PrintSet,
  RequestFeedback,
} from '../../DeskParts.tsx';
import { EmptyDesk, useDeskParams } from '../../DeskLists.tsx';
import { deskDataKey, deskPathKey, pieceName, useCatalog, useDeskData } from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import {
  cash,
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

const root = '/api/desk/returns';
const terms = {
  refund: 'Original payment refund',
  exchange: 'Exchange',
  credit: 'Shop credit',
} as const;
type Receipt = { purchase: PurchaseDetail; returns: ReturnRecord[]; daysSince: number };
type FormLine = {
  qty: string;
  condition: ReturnInput['lines'][number]['condition'];
  reason: string;
};
type DeskReturnInput = Omit<ReturnInput, 'at' | 'shop'>;
const steps = ['Choose pieces', 'Choose outcome', 'Review'];
const payment = (method: string) => method.charAt(0).toUpperCase() + method.slice(1);

export function ReturnsPage({ at }: { at: Date }) {
  const list = useCounterPage<ReturnRecord>(root, at, 'Could not load returns.', {}, 'at', 'desc');
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState('');
  const [fields, setFields] = useState<FieldErrors>({});
  function check() {
    const valid = /^[A-Z\d][A-Z\d-]{2,99}$/i.test(receipt.trim());
    setFields(valid ? {} : { receipt: 'Enter the number from the receipt.' });
    return valid;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (check()) void navigate(routes.url('returnReceipt', { id: receipt.trim().toUpperCase() }));
  }
  return (
    <>
      <PageHead title="Returns and exchanges" />
      <form className="desk-form-row" onSubmit={submit} noValidate>
        <FormProblem fields={fields} />
        <Input
          label="Receipt number"
          value={receipt}
          maxLength={100}
          onBlur={check}
          error={fields.receipt}
          onChange={(event) => {
            setReceipt(event.target.value);
            setFields({});
          }}
        />
        <Button type="submit">Find receipt</Button>
      </form>
      <section className="desk-section desk-results" aria-labelledby="recent-returns">
        <h2 className="h-section" id="recent-returns">
          Returns at this shop
        </h2>
        <CounterTable
          label="Returns"
          loading="Loading returns…"
          list={list}
          getKey={(row) => row.id}
          empty="This shop has no returns yet."
          action={
            <Button
              variant="outline"
              onClick={() =>
                document.querySelector<HTMLInputElement>('input[maxlength="100"]')?.focus()
              }
            >
              Find a receipt
            </Button>
          }
          columns={[
            {
              key: 'id',
              label: 'Return',
              cell: (row) => (
                <Link
                  className="link-under"
                  data-desk-row
                  to={routes.url('returnSlip', { id: row.id })}
                >
                  {row.id}
                </Link>
              ),
            },
            {
              key: 'purchase',
              label: 'Receipt',
              cell: (row) => (
                <Link
                  className="link-under"
                  to={routes.url('returnReceipt', { id: row.purchaseId })}
                >
                  {row.purchaseId}
                </Link>
              ),
            },
            {
              key: 'pieces',
              label: 'Pieces',
              cell: (row) =>
                row.lines
                  .map(
                    (line) =>
                      pieceName(line.slug, names) +
                      ' · ' +
                      line.size +
                      (line.qty > 1 ? ' × ' + line.qty : ''),
                  )
                  .join(', '),
            },
            { key: 'at', label: 'Returned', cell: (row) => <DeskTime at={row.at} /> },
            { key: 'outcome', label: 'Outcome', cell: (row) => terms[row.outcome.kind] },
            { key: 'amount', label: 'Value', cell: (row) => cash(row.amountCents), num: true },
          ]}
        />
      </section>
    </>
  );
}

const receiptMessage = 'Could not load this receipt. Check its number and try again.';
export function ReturnReceiptPage({ id, at, user }: { id: string; at: Date; user: Staff }) {
  const path = root + '/receipts/' + encodeURIComponent(id);
  const receipt = useDeskData<Receipt>(path, at, receiptMessage);
  const catalog = useCatalog(at);
  const labels = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const row = receipt.data;
  return (
    <>
      <PageHead
        title={'Receipt ' + id}
        back={{ to: routes.url('returns'), label: 'Back to returns' }}
      />
      <RequestFeedback
        pending={receipt.isPending}
        error={receipt.error}
        retry={receipt.refetch}
        label="Loading receipt…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {row && (
        <>
          <FactsPanel
            facts={[
              ['Purchased', <DeskTime key="purchased" at={row.purchase.at} />],
              [
                'Original payment',
                row.purchase.payments
                  .map((entry) => payment(entry.method) + ' · ' + cash(entry.amountCents))
                  .join(', '),
              ],
            ]}
          />
          {row.daysSince > 14 ? (
            <EmptyDesk
              action={
                <Link className="link-under" to={routes.url('returns')}>
                  Find another receipt
                </Link>
              }
            >
              This purchase is outside its 14-day return window.
            </EmptyDesk>
          ) : (
            <ReturnForm
              receipt={row}
              at={at}
              names={labels}
              user={user}
              cache={deskPathKey(path, at, receiptMessage)}
            />
          )}
        </>
      )}
    </>
  );
}

function ReturnForm({
  receipt,
  at,
  names,
  user,
  cache,
}: {
  receipt: Receipt;
  at: Date;
  names: ReadonlyMap<string, string>;
  user: Staff;
  cache: ReturnType<typeof deskPathKey>;
}) {
  const [selected, setSelected] = useState<Record<string, FormLine>>({});
  const [phase, setPhase] = useState(0);
  const [outcome, setOutcome] = useState<ReturnInput['outcome']['kind']>('refund');
  const [exchangeSlug, setExchangeSlug] = useState('');
  const [exchangeSize, setExchangeSize] = useState('');
  const [fields, setFields] = useState<FieldErrors>({});
  const [confirm, setConfirm] = useState<DeskReturnInput>();
  const purchase = receipt.purchase;
  const client = useQueryClient();
  const navigate = useNavigate();
  const write = useCounterWrite();
  const pieces = purchase.items.filter((line) => line.id in selected);
  const quantity = pieces.reduce((sum, line) => sum + deskNumber(selected[line.id].qty), 0);
  const amount = pieces.reduce(
    (sum, line) => sum + Math.round(line.price * 100) * deskNumber(selected[line.id].qty),
    0,
  );
  const anySale = pieces.some((line) => line.sale);
  const requireManager = amount > managerReturnCents && user.role !== 'manager';
  const exchangePath = root + '/exchange-stock/' + encodeURIComponent(exchangeSlug);
  const stock = useDeskData<{ sizes: Record<string, number> }>(
    exchangePath,
    at,
    'Could not load exchange stock at this shop.',
    Boolean(exchangeSlug) && outcome === 'exchange',
  );
  const choices = Object.entries(stock.data?.sizes ?? {}).filter(
    ([, available]) => available >= quantity && available > 0,
  );
  const mutation = useMutation({
    mutationFn: (input: DeskReturnInput) =>
      write<ReturnRecord>(root, input, 'Could not post this return.', { repeatSafe: true }),
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey: cache });
      const before = client.getQueryData<Receipt>(cache);
      if (before) {
        const draft: ReturnRecord = {
          ...input,
          id: 'pending',
          at: new Date().toISOString(),
          shopId: user.shopId,
          amountCents: amount,
          lines: input.lines.map((line) => {
            const sale = purchase.items.find((item) => item.id === line.lineId)!;
            return { ...line, slug: sale.slug, size: sale.size, unitPrice: sale.price };
          }),
        };
        client.setQueryData<Receipt>(cache, { ...before, returns: [...before.returns, draft] });
      }
      return before;
    },
    onError: (error, _input, before) => {
      if (before) client.setQueryData(cache, before);
      const server = serverFields(error);
      setFields(server);
      if (Object.keys(server).some((key) => key.startsWith('lines.'))) setPhase(0);
      else if (server.outcome) setPhase(1);
    },
    onSuccess: (after) => {
      void client.invalidateQueries({ queryKey: deskDataKey });
      void navigate(routes.url('returnSlip', { id: after.id }) + '?posted=1');
    },
  });
  function remaining(line: PurchaseDetail['items'][number]) {
    return (
      line.qty -
      receipt.returns
        .flatMap((row) => row.lines)
        .filter((entry) => entry.lineId === line.id)
        .reduce((total, entry) => total + entry.qty, 0)
    );
  }
  function toggle(id: string, checked: boolean) {
    setSelected((previous) =>
      checked
        ? { ...previous, [id]: { qty: '1', condition: 'as-new', reason: '' } }
        : Object.fromEntries(Object.entries(previous).filter(([key]) => key !== id)),
    );
    setFields({});
    mutation.reset();
  }
  function set(id: string, field: keyof FormLine, value: string) {
    setSelected((previous) => ({ ...previous, [id]: { ...previous[id], [field]: value } }));
    mutation.reset();
  }
  function payload(): DeskReturnInput {
    return {
      purchaseId: purchase.id,
      lines: pieces.map((line) => ({
        lineId: line.id,
        qty: deskNumber(selected[line.id].qty),
        condition: selected[line.id].condition,
        reason: selected[line.id].reason,
      })),
      outcome:
        outcome === 'exchange'
          ? { kind: outcome, slug: exchangeSlug, size: exchangeSize, qty: quantity }
          : { kind: outcome },
    };
  }
  function selectedErrors() {
    const found: FieldErrors = {};
    if (!pieces.length) found.lines = 'Choose one or more eligible pieces.';
    for (const [index, line] of pieces.entries()) {
      const entry = selected[line.id];
      const entered = deskNumber(entry.qty);
      if (!Number.isInteger(entered) || entered < 1 || entered > remaining(line))
        found['lines.' + index + '.qty'] = 'Enter a quantity from 1 to ' + remaining(line) + '.';
      if (entry.condition !== 'as-new')
        found['lines.' + index + '.condition'] = 'Returns must be unworn with the tags attached.';
      if (!entry.reason.trim())
        found['lines.' + index + '.reason'] = 'Enter a reason for returning this piece.';
    }
    return found;
  }
  function outcomeErrors() {
    const messages: FieldErrors = {};
    if (anySale && outcome !== 'exchange') messages.outcome = 'Sale pieces can be exchanged.';
    if (
      outcome === 'exchange' &&
      (!exchangeSlug || !choices.some(([size]) => size === exchangeSize))
    ) {
      messages.outcome = 'Choose a replacement size that is available at this shop.';
    }
    return messages;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = phase === 0 ? selectedErrors() : { ...selectedErrors(), ...outcomeErrors() };
    setFields(found);
    if (Object.keys(found).length) return;
    if (phase === 0) {
      if (anySale) setOutcome('exchange');
      if (!exchangeSlug) setExchangeSlug(pieces[0].slug);
      setPhase(1);
    } else if (phase === 1) setPhase(2);
    else {
      const body = payload();
      const parsed = deskPostReturn.safeParse({ ...body, key: 'draft' });
      if (!parsed.success) setFields(errorsFor(parsed.error));
      else if (!requireManager) setConfirm(body);
    }
  }
  const sellable = purchase.items.some((line) => remaining(line) > 0);
  if (!sellable && !mutation.isPending)
    return (
      <EmptyDesk
        action={
          <Link className="link-under" to={routes.url('returns')}>
            Find another receipt
          </Link>
        }
      >
        Every piece on this receipt has been returned.
      </EmptyDesk>
    );

  return (
    <section className="desk-section" aria-label="Start a return">
      <Stepper
        label="Return steps"
        steps={steps}
        current={phase}
        onGoBack={(index) => {
          if (!mutation.isPending) {
            setPhase(index);
            setFields({});
          }
        }}
      />
      <form onSubmit={submit} noValidate>
        <FormProblem fields={fields} error={mutation.error} />
        {phase === 0 &&
          purchase.items.map((line) => {
            const entry = selected[line.id];
            const index = pieces.findIndex((item) => item.id === line.id);
            const key = 'lines.' + index;
            const name = pieceName(line.slug, names) + ' · ' + line.size;
            const limit = remaining(line);
            return (
              <fieldset className="desk-operation-line" key={line.id}>
                <legend>{name}</legend>
                <label className="desk-slip-control">
                  <input
                    type="checkbox"
                    checked={!!entry}
                    disabled={limit < 1}
                    onChange={(event) => toggle(line.id, event.target.checked)}
                  />
                  Return this piece
                </label>
                <p>
                  {limit > 0 ? limit + ' available to return' : 'Already returned'} ·{' '}
                  {cash(Math.round(line.price * 100))} {line.sale && '· Sale'}
                </p>
                {entry && (
                  <>
                    <div className="desk-form-row">
                      <Input
                        label={'Quantity · ' + name}
                        type="number"
                        min={1}
                        max={limit}
                        error={fields[key + '.qty']}
                        value={entry.qty}
                        onChange={(event) => set(line.id, 'qty', event.target.value)}
                        onBlur={() => setFields(selectedErrors())}
                      />
                      <Select
                        label={'Condition · ' + name}
                        value={entry.condition}
                        error={fields[key + '.condition']}
                        onChange={(event) => set(line.id, 'condition', event.target.value)}
                        onBlur={() => setFields(selectedErrors())}
                      >
                        <option value="as-new">As new, tags attached</option>
                        <option value="worn">Worn</option>
                        <option value="damaged">Damaged</option>
                      </Select>
                    </div>
                    <Textarea
                      label={'Reason · ' + name}
                      rows={2}
                      value={entry.reason}
                      maxLength={1000}
                      error={fields[key + '.reason']}
                      onChange={(event) => set(line.id, 'reason', event.target.value)}
                      onBlur={() => setFields(selectedErrors())}
                    />
                  </>
                )}
              </fieldset>
            );
          })}
        {phase === 1 && (
          <div className="desk-operation-line">
            {anySale && <p>Sale pieces can be exchanged.</p>}
            <Select
              label="Outcome"
              value={outcome}
              error={fields.outcome}
              onBlur={() => setFields(outcomeErrors())}
              onChange={(event) => {
                setOutcome(event.target.value as typeof outcome);
                setFields({});
              }}
            >
              <option value="refund" disabled={anySale}>
                Refund to original payment
              </option>
              <option value="exchange">Exchange</option>
              <option value="credit" disabled={anySale}>
                Issue shop credit
              </option>
            </Select>
            {outcome === 'exchange' && (
              <>
                <Combobox
                  label="Replacement piece"
                  value={exchangeSlug}
                  options={Array.from(
                    new Map([
                      ...names,
                      ...(exchangeSlug && !names.has(exchangeSlug)
                        ? [[exchangeSlug, pieceName(exchangeSlug, names)] as const]
                        : []),
                    ]),
                    ([value, label]) => ({ value, label }),
                  )}
                  onChange={(slug) => {
                    setExchangeSlug(slug);
                    setExchangeSize('');
                  }}
                />
                <RequestFeedback
                  pending={stock.isPending}
                  error={stock.error}
                  retry={stock.refetch}
                  label="Loading exchange sizes…"
                />
                {stock.data &&
                  (choices.length ? (
                    <Select
                      label="Replacement size"
                      value={exchangeSize}
                      error={fields.outcome}
                      onChange={(event) => setExchangeSize(event.target.value)}
                      onBlur={() => setFields(outcomeErrors())}
                    >
                      <option value="">Choose a size</option>
                      {choices.map(([size, available]) => (
                        <option key={size} value={size}>
                          {size} · {available} on hand
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <p role="status">
                      No sizes have enough stock for this exchange. Choose another piece.
                    </p>
                  ))}
              </>
            )}
          </div>
        )}
        {phase === 2 && (
          <div className="desk-operation-line">
            <h2 className="h-section">Review the return</h2>
            <ul>
              {pieces.map((line) => (
                <li key={line.id}>
                  {pieceName(line.slug, names)} · {line.size} × {selected[line.id].qty}
                </li>
              ))}
            </ul>
            <p>
              {terms[outcome]} · {cash(amount)}
            </p>
            {outcome === 'exchange' && (
              <p>
                Replacement · {pieceName(exchangeSlug, names)} · {exchangeSize}
              </p>
            )}
            {requireManager && (
              <p id="returns-manager">
                A manager must approve returns over {cash(managerReturnCents)}.
              </p>
            )}
          </div>
        )}
        <Button
          type="submit"
          disabled={mutation.isPending || (phase === 2 && requireManager)}
          aria-describedby={phase === 2 && requireManager ? 'returns-manager' : undefined}
        >
          {mutation.isPending
            ? 'Posting return…'
            : phase === 0
              ? 'Choose an outcome'
              : phase === 1
                ? 'Review return'
                : 'Confirm and post'}
        </Button>
      </form>
      {confirm && (
        <ConfirmAction
          title="Post this return?"
          confirm="Post return"
          onClose={() => setConfirm(undefined)}
          onConfirm={() => {
            const body = confirm;
            setConfirm(undefined);
            mutation.mutate(body);
          }}
        >
          The pieces will be returned to this shop and the selected outcome will be recorded.
        </ConfirmAction>
      )}
    </section>
  );
}

export function ReturnSlipPage({ at, id }: { at: Date; id: string }) {
  const posted = useDeskParams().params.has('posted');
  const record = useDeskData<ReturnRecord>(
    root + '/' + encodeURIComponent(id),
    at,
    'Could not load this return slip.',
  );
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const row = record.data;
  return (
    <div className="desk-slip-set">
      <div className="desk-no-print">
        <PageHead
          title={'Return slip' + (row ? ' ' + row.id : '')}
          back={{ to: routes.url('returns'), label: 'Back to returns' }}
        >
          {row && <PrintButton label="Print return slip" />}
        </PageHead>
        {posted && row && <CounterNotice>Return posted at this shop.</CounterNotice>}
        <RequestFeedback
          pending={record.isPending}
          error={record.error}
          retry={record.refetch}
          label="Loading return slip…"
        />
        <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      </div>
      {row && (
        <PrintSet label="Print return slip">
          <article className="desk-slip">
            <p className="micro">Søren &amp; Thorne</p>
            <h2>{row.id}</h2>
            <dl className="desk-facts">
              <dt>Receipt</dt>
              <dd>{row.purchaseId}</dd>
              <dt>Date</dt>
              <dd>
                <DeskTime at={row.at} />
              </dd>
              <dt>Outcome</dt>
              <dd>{terms[row.outcome.kind]}</dd>
              <dt>Value</dt>
              <dd>{cash(row.amountCents)}</dd>
              {row.creditCard && (
                <>
                  <dt>Shop credit</dt>
                  <dd>{row.creditCard}</dd>
                </>
              )}
            </dl>
            <Table
              caption="Returned pieces"
              density="compact"
              className="desk-table desk-slip-lines"
            >
              <thead>
                <tr>
                  {['Piece', 'Size', 'Quantity', 'Reason'].map((title) => (
                    <th scope="col" key={title}>
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {row.lines.map((line) => (
                  <tr key={line.lineId}>
                    <th scope="row">{pieceName(line.slug, names)}</th>
                    <td>{line.size}</td>
                    <td>{line.qty}</td>
                    <td>{line.reason}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {row.payments?.map((entry, index) => (
              <p key={index}>
                {payment(entry.method)} · {cash(entry.amountCents)}
              </p>
            ))}
          </article>
        </PrintSet>
      )}
    </div>
  );
}
