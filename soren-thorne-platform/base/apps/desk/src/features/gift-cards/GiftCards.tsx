import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input, Textarea } from '@st/ui';
import { deskIssueGiftCard } from '@st/shared/contracts/desk-operations';
import { cardNumber, type GiftCard, type IssueGiftCard } from '@st/shared/contracts/vendor-retail';
import type { Staff } from '../../api.ts';
import {
  ConfirmAction,
  DeskTime,
  FactsPanel,
  PageHead,
  PrintButton,
  PrintSet,
  RequestFeedback,
  StatusPill,
} from '../../DeskParts.tsx';
import { EmptyDesk } from '../../DeskLists.tsx';
import { deskDataKey, deskPathKey, useDeskData } from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import {
  cash,
  CounterNotice,
  CounterTable,
  errorsFor,
  FormProblem,
  serverFields,
  useCounterPage,
  useCounterWrite,
  type FieldErrors,
} from '../operations/CounterViews.tsx';

const root = '/api/desk/gift-cards';
const issueFields = { amount: '', buyer: '', recipient: '', message: '' };
const cardMessage = 'Could not find this gift card.';
type IssueFields = typeof issueFields;
type IssuedCard = GiftCard & { pin: string };
type CardIssue = Omit<IssueGiftCard, 'at' | 'shop'>;
const shopNames: Record<string, string> = {
  'red-hook': 'Red Hook',
  'fort-greene': 'Fort Greene',
  greenpoint: 'Greenpoint',
};
const actionTitles = { issued: 'Issued', used: 'Used', voided: 'Voided' } as const;
const presets = [25, 50, 100, 150, 250];
const plainCardMessages = {
  buyer: 'Enter the buyer’s name.',
  recipient: 'Enter the recipient’s name.',
};

export function GiftCardsPage({ at }: { at: Date }) {
  const list = useCounterPage<GiftCard>(
    root,
    at,
    'Could not load gift cards.',
    {},
    'issued',
    'desc',
  );
  const [number, setNumber] = useState('');
  const [invalid, setInvalid] = useState('');
  const navigate = useNavigate();
  function validate() {
    const parsed = cardNumber.safeParse(number);
    setInvalid(parsed.success ? '' : 'Enter the full gift card number.');
    return parsed;
  }
  function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = validate();
    if (parsed.success) void navigate(routes.url('giftCard', { number: parsed.data }));
  }
  return (
    <>
      <PageHead title="Gift cards">
        <Link className="btn-outline" to={routes.url('giftCardIssue')}>
          Issue gift card
        </Link>
      </PageHead>
      <form className="desk-form-row" onSubmit={lookup} noValidate>
        <FormProblem fields={invalid ? { number: invalid } : {}} />
        <Input
          label="Gift card number"
          value={number}
          maxLength={13}
          error={invalid || undefined}
          onChange={(event) => {
            setNumber(event.target.value);
            setInvalid('');
          }}
          onBlur={validate}
        />
        <Button type="submit">Look up balance</Button>
      </form>
      <section className="desk-section desk-results" aria-labelledby="card-register">
        <h2 id="card-register" className="h-section">
          Issued at this shop
        </h2>
        <CounterTable
          label="Gift cards"
          loading="Loading gift cards…"
          list={list}
          getKey={(row) => row.number}
          empty="This counter has not issued any gift cards."
          action={
            <Link className="link-under" to={routes.url('giftCardIssue')}>
              Issue a gift card
            </Link>
          }
          columns={[
            {
              key: 'number',
              label: 'Card',
              cell: (row) => (
                <Link
                  className="link-under"
                  data-desk-row
                  to={routes.url('giftCard', { number: row.number })}
                >
                  {row.number}
                </Link>
              ),
            },
            { key: 'issued', label: 'Issued', cell: (row) => <DeskTime at={row.issuedAt} /> },
            { key: 'recipient', label: 'Recipient', cell: (row) => row.recipient },
            { key: 'amount', label: 'Amount', cell: (row) => cash(row.amountCents), num: true },
            { key: 'balance', label: 'Balance', cell: (row) => cash(row.balanceCents), num: true },
            {
              key: 'status',
              label: 'Status',
              cell: (row) => (
                <StatusPill>{row.status === 'active' ? 'Active' : 'Voided'}</StatusPill>
              ),
            },
          ]}
        />
      </section>
    </>
  );
}

export function GiftCardIssuePage() {
  const [draft, setDraft] = useState<IssueFields>(issueFields);
  const [fields, setFields] = useState<FieldErrors>({});
  const [confirm, setConfirm] = useState<CardIssue>();
  const client = useQueryClient();
  const navigate = useNavigate();
  const write = useCounterWrite();
  const issue = useMutation({
    mutationFn: (data: CardIssue) =>
      write<IssuedCard>(root, data, 'Could not issue the gift card.', { repeatSafe: true }),
    onError: (error) => setFields(serverFields(error)),
    onSuccess: (card) => {
      void client.invalidateQueries({ queryKey: deskDataKey });
      void navigate(routes.url('giftCardInsert', { number: card.number }), {
        state: { issued: card },
      });
    },
  });

  function validate() {
    const validMoney = /^\d+(?:\.\d{1,2})?$/.test(draft.amount.trim());
    const amountCents = validMoney ? Math.round(Number(draft.amount) * 100) : 0;
    const parsed = deskIssueGiftCard.safeParse({
      amountCents,
      buyer: draft.buyer,
      recipient: draft.recipient,
      message: draft.message,
      key: 'draft',
    });
    const errors = parsed.success ? {} : errorsFor(parsed.error, plainCardMessages);
    if (!validMoney || amountCents < 1 || amountCents > 10000000)
      errors.amountCents = 'Enter a gift amount between $0.01 and $100,000.';
    setFields(errors);
    return Object.keys(errors).length
      ? undefined
      : {
          amountCents,
          buyer: draft.buyer.trim(),
          recipient: draft.recipient.trim(),
          message: draft.message.trim(),
        };
  }
  function change(field: keyof IssueFields, value: string) {
    setDraft((row) => ({ ...row, [field]: value }));
    issue.reset();
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = validate();
    if (data) setConfirm(data);
  }

  return (
    <>
      <PageHead
        title="Issue gift card"
        back={{ to: routes.url('giftCards'), label: 'Back to gift cards' }}
      />
      <form className="desk-counter-form" onSubmit={submit} noValidate>
        <FormProblem fields={fields} error={issue.error} />
        <div className="desk-amount">
          <Input
            label="Amount in dollars"
            inputMode="decimal"
            value={draft.amount}
            maxLength={12}
            error={fields.amountCents}
            onBlur={validate}
            onChange={(event) => change('amount', event.target.value)}
          />
        </div>
        <div className="desk-presets" role="group" aria-label="Common amounts">
          {presets.map((dollars) => (
            <Button
              key={dollars}
              variant="outline"
              aria-pressed={draft.amount === String(dollars)}
              onClick={() => {
                change('amount', String(dollars));
                setFields(({ amountCents: _amount, ...rest }) => rest);
              }}
            >
              {cash(dollars * 100).replace('.00', '')}
            </Button>
          ))}
        </div>
        <div className="desk-field-pair">
          <Input
            label="Buyer name"
            value={draft.buyer}
            maxLength={160}
            error={fields.buyer}
            onBlur={validate}
            onChange={(event) => change('buyer', event.target.value)}
          />
          <Input
            label="Recipient name"
            value={draft.recipient}
            maxLength={160}
            error={fields.recipient}
            onBlur={validate}
            onChange={(event) => change('recipient', event.target.value)}
          />
        </div>
        <Textarea
          label="Gift message"
          value={draft.message}
          maxLength={1000}
          rows={4}
          error={fields.message}
          onBlur={validate}
          onChange={(event) => change('message', event.target.value)}
        />
        <Button type="submit" disabled={issue.isPending}>
          {issue.isPending ? 'Issuing card…' : 'Review gift card'}
        </Button>
      </form>
      {confirm && (
        <ConfirmAction
          title="Issue this gift card?"
          confirm="Issue card"
          onClose={() => setConfirm(undefined)}
          onConfirm={() => {
            const data = confirm;
            setConfirm(undefined);
            issue.mutate(data);
          }}
        >
          Issue {cash(confirm.amountCents)} for {confirm.recipient}. The card can be used at any
          Søren &amp; Thorne shop.
        </ConfirmAction>
      )}
    </>
  );
}

export function GiftCardPage({ at, number, user }: { at: Date; number: string; user: Staff }) {
  const path = root + '/' + encodeURIComponent(number);
  const data = useDeskData<GiftCard>(path, at, cardMessage);
  const [confirm, setConfirm] = useState(false);
  const write = useCounterWrite();
  const cache = deskPathKey(path, at, cardMessage);
  const client = useQueryClient();
  const voidCard = useMutation({
    mutationFn: () =>
      write<GiftCard>(path + '/void', {}, 'Could not void this gift card.', { repeatSafe: true }),
    onMutate: async () => {
      await client.cancelQueries({ queryKey: cache });
      const before = client.getQueryData<GiftCard>(cache);
      if (before) client.setQueryData(cache, { ...before, balanceCents: 0, status: 'void' });
      return before;
    },
    onError: (_problem, _input, before) => {
      if (before) client.setQueryData(cache, before);
    },
    onSuccess: (after) => {
      client.setQueryData(cache, after);
      void client.invalidateQueries({ queryKey: deskDataKey });
    },
  });
  const row = data.data;
  const manager = user.role === 'manager';
  return (
    <>
      <PageHead
        title={'Gift card ' + number}
        back={{ to: routes.url('giftCards'), label: 'Back to gift cards' }}
      >
        {row?.status === 'active' && (
          <Link className="btn-outline" to={routes.url('giftCardInsert', { number: row.number })}>
            Print insert
          </Link>
        )}
      </PageHead>
      <RequestFeedback
        pending={data.isPending}
        error={data.error}
        retry={data.refetch}
        label="Loading gift card balance…"
      />
      {row && (
        <>
          <FactsPanel
            facts={[
              [
                'Card number',
                <span key="number" className="mono">
                  {row.number}
                </span>,
              ],
              ['Balance', cash(row.balanceCents)],
              ['Issued', <DeskTime key="issued" at={row.issuedAt} />],
              ['Issued at', shopNames[row.issuedShop] ?? row.issuedShop],
              ['Recipient', row.recipient],
              [
                'Status',
                <StatusPill key="status">
                  {row.status === 'active' ? 'Active' : 'Voided'}
                </StatusPill>,
              ],
            ]}
          >
            {row.status === 'active' && (
              <div className="desk-form-row desk-actions">
                <Button
                  variant="outline"
                  disabled={!manager || voidCard.isPending}
                  aria-describedby={!manager ? 'card-manager' : undefined}
                  onClick={() => setConfirm(true)}
                >
                  Void gift card
                </Button>
                {!manager && (
                  <p className="desk-hint" id="card-manager">
                    Only a manager can void a gift card.
                  </p>
                )}
              </div>
            )}
          </FactsPanel>
          {voidCard.isPending && <p role="status">Voiding this card…</p>}
          {voidCard.isSuccess && <CounterNotice>Gift card voided.</CounterNotice>}
          <RequestFeedback error={voidCard.error} label="" />
          <section className="desk-section" aria-labelledby="card-history">
            <h2 id="card-history" className="h-section">
              Card history
            </h2>
            {row.history.length ? (
              <ol className="desk-notes">
                {[...row.history]
                  .sort((a, b) => b.at.localeCompare(a.at))
                  .map((entry) => (
                    <li key={entry.id}>
                      <strong>{actionTitles[entry.kind]}</strong>
                      <p className="desk-meta">
                        {(shopNames[entry.shopId] ?? entry.shopId) +
                          ' · ' +
                          cash(entry.amountCents)}{' '}
                        · <DeskTime at={entry.at} />
                      </p>
                    </li>
                  ))}
              </ol>
            ) : (
              <EmptyDesk
                action={
                  <Link className="link-under" to={routes.url('giftCards')}>
                    Find another card
                  </Link>
                }
              >
                There is no card history yet.
              </EmptyDesk>
            )}
          </section>
        </>
      )}
      {confirm && (
        <ConfirmAction
          title="Void this gift card?"
          confirm="Confirm void"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            voidCard.mutate();
          }}
        >
          The remaining balance of {cash(row?.balanceCents ?? 0)} will be removed.
        </ConfirmAction>
      )}
    </>
  );
}

export function GiftCardInsertPage({ at, number }: { at: Date; number: string }) {
  const { state } = useLocation();
  const issued = (state as { issued?: IssuedCard } | null)?.issued;
  const data = useDeskData<GiftCard>(root + '/' + encodeURIComponent(number), at, cardMessage);
  const row = data.data;
  const pin = issued?.number === row?.number ? issued?.pin : undefined;
  return (
    <div className="desk-slip-set">
      <div className="desk-no-print">
        <PageHead
          title="Gift card insert"
          back={{ to: routes.url('giftCard', { number }), label: 'Back to gift card' }}
        >
          {row && <PrintButton label="Print insert" />}
        </PageHead>
        {pin && (
          <CounterNotice>Gift card issued. Print the insert for the recipient.</CounterNotice>
        )}
        <RequestFeedback
          pending={data.isPending}
          error={data.error}
          retry={data.refetch}
          label="Loading gift card insert…"
        />
      </div>
      {row && (
        <PrintSet label="Print gift card insert">
          <article className="desk-slip">
            <p className="micro">Søren &amp; Thorne</p>
            <h2>A gift for {row.recipient}</h2>
            <p>
              {cash(row.amountCents)} · From {row.buyer}
            </p>
            {row.message && <p className="desk-note-body">{row.message}</p>}
            <dl className="desk-facts">
              <dt>Gift card</dt>
              <dd className="mono">{row.number}</dd>
              {pin && (
                <>
                  <dt>PIN</dt>
                  <dd className="mono">{pin}</dd>
                </>
              )}
            </dl>
            <p>Valid at every Søren &amp; Thorne shop.</p>
          </article>
        </PrintSet>
      )}
    </div>
  );
}
