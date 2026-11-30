import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Input, Select } from '@st/ui';
import { Link, useSearchParams } from 'react-router-dom';
import { apiPath } from '@st/shared/browser-clock';
import { messagePreviewQuery, type Message } from '@st/shared/contracts/messages';
import { MessageTime, officeRead, MessageSkeleton } from './message-display.tsx';

type Preview = {
  ref: string;
  locale: 'en' | 'es';
  messages: (Omit<Message, 'sendAt'> & { sendAt: string })[];
};
type Mode = 'reservation' | 'hem' | 'digest';
export function PreviewPage() {
  const [params, setParams] = useSearchParams();
  const ref = params.get('ref') ?? '',
    code = params.get('code') ?? '',
    hem = params.get('hem') ?? '',
    digest = params.get('digest') ?? '',
    week = params.get('week') ?? '';
  const [mode, setMode] = useState<Mode>(digest ? 'digest' : hem ? 'hem' : 'reservation');
  const [draft, setDraft] = useState({ ref, code, hem, digest, week });
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    setMode(digest ? 'digest' : hem ? 'hem' : 'reservation');
    setDraft({ ref, code, hem, digest, week });
    setErrors({});
  }, [ref, code, hem, digest, week]);
  const selection = digest ? { digest, week } : hem ? { hem } : { ref, code };
  const valid = messagePreviewQuery.safeParse(selection).success;
  const requested = Boolean(ref || code || hem || digest);
  const path = apiPath(
    '/api/office/messages/preview?' +
      (digest
        ? new URLSearchParams({ digest, week })
        : hem
          ? new URLSearchParams({ hem })
          : new URLSearchParams({ ref, code })),
  );
  const preview = useQuery({
    queryKey: ['office', 'messages', 'preview', path],
    queryFn: ({ signal }) =>
      officeRead<Preview>(
        path,
        signal,
        'Could not load this preview. Check the reference and code.',
      ),
    retry: false,
    enabled: valid,
  });
  function validate() {
    const parsed = messagePreviewQuery.safeParse(
      mode === 'digest'
        ? { digest: draft.digest, week: draft.week }
        : mode === 'hem'
          ? { hem: draft.hem }
          : { ref: draft.ref, code: draft.code },
    );
    const result: Record<string, string> = {};
    if (!parsed.success) {
      if (mode === 'digest') {
        if (!draft.digest.trim()) result.digest = 'Enter a customer ID.';
        if (!draft.week || new Date(draft.week + 'T12:00:00Z').getUTCDay() !== 4)
          result.week = 'Choose a Thursday.';
      } else if (mode === 'hem') result.hem = 'Enter HM- followed by four letters or numbers.';
      else {
        if (!/^ST-[A-Z0-9]{4}$/i.test(draft.ref.trim()))
          result.ref = 'Enter ST- followed by four letters or numbers.';
        if (!/^[a-z0-9]{6}$/i.test(draft.code.trim()))
          result.code = 'Enter the six-character code.';
      }
    }
    return result;
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const issues = validate();
    setErrors(issues);
    if (Object.keys(issues).length) return;
    const next = new URLSearchParams(params);
    for (const key of ['ref', 'code', 'hem', 'digest', 'week']) next.delete(key);
    if (mode === 'digest') {
      next.set('digest', draft.digest.trim());
      next.set('week', draft.week);
    } else if (mode === 'hem') next.set('hem', draft.hem.trim().toUpperCase());
    else {
      next.set('ref', draft.ref.trim().toUpperCase());
      next.set('code', draft.code.trim().toLowerCase());
    }
    setParams(next);
  }
  function field(key: keyof typeof draft) {
    return {
      value: draft[key],
      error: errors[key],
      maxLength: 12,
      required: true,
      onBlur: () => setErrors((old) => ({ ...old, [key]: validate()[key] ?? '' })),
      onChange: (event: { target: { value: string } }) =>
        setDraft((old) => ({ ...old, [key]: event.target.value })),
    };
  }
  return (
    <>
      <h1>Message preview</h1>
      <form className="office-message-controls" onSubmit={submit} noValidate>
        {Object.values(errors).some(Boolean) && <p role="alert">Check the marked fields.</p>}
        <Select
          label="Preview type"
          value={mode}
          onChange={(event) => {
            setMode(event.target.value as Mode);
            setErrors({});
          }}
        >
          <option value="reservation">Reservation</option>
          <option value="hem">Hem ticket</option>
          <option value="digest">Wishlist digest</option>
        </Select>
        {mode === 'digest' ? (
          <>
            <Input label="Customer ID" {...field('digest')} />
            <Input label="Week ending Thursday" type="date" {...field('week')} />
          </>
        ) : mode === 'hem' ? (
          <Input label="Hem reference" {...field('hem')} />
        ) : (
          <>
            <Input label="Reservation reference" {...field('ref')} />
            <Input label="Reservation code" {...field('code')} />
          </>
        )}
        <Button type="submit" disabled={preview.isFetching}>
          Preview messages
        </Button>
      </form>
      {requested && !valid && <p role="alert">Check the reference and try again.</p>}
      {valid && preview.isPending && <MessageSkeleton label="Loading messages…" />}
      {preview.isError && (
        <div role="alert">
          <p>{preview.error.message}</p>
          <Button onClick={() => void preview.refetch()}>Try again</Button>
        </div>
      )}
      {preview.data && (
        <section aria-labelledby="reservation-messages" className="office-message-list">
          <h2 id="reservation-messages">Messages for {preview.data.ref}</h2>
          <p>{preview.data.locale === 'es' ? 'Spanish' : 'English'}</p>
          {preview.data.messages.length ? (
            preview.data.messages.map((message) => (
              <article key={message.name + '/' + message.sendAt}>
                <h3>{message.name}</h3>
                <p className="micro">
                  {message.kind === 'email' ? 'Email' : 'Text'} ·{' '}
                  <MessageTime at={message.sendAt} />
                </p>
                {message.subject && (
                  <p lang={preview.data.locale} className="office-message-subject">
                    {message.subject}
                  </p>
                )}
                <p lang={preview.data.locale} className="office-message-body">
                  {message.body}
                </p>
              </article>
            ))
          ) : (
            <p>
              {digest
                ? 'No saved sizes returned for this digest, or the customer has paused it.'
                : hem
                  ? 'No messages for this ticket yet. Its ready mark opens the collection text.'
                  : 'No messages for this reservation.'}
            </p>
          )}
          <Link to={'/office/messages/log?q=' + preview.data.ref}>Find deliveries</Link>
        </section>
      )}
    </>
  );
}
