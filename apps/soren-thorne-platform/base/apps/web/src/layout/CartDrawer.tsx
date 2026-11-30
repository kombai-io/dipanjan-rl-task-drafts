import { Photograph } from '@st/ui';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Icon, Price } from '@st/ui';
import type { CustomerProfile } from '@st/shared/contracts/session';
import { useCatalog } from '../features/catalog/query.ts';
import {
  Field,
  FormSummary,
  Retry,
  Skeleton,
  Toast,
  WebError,
  validEmail,
  validMobile,
} from '../features/feedback.tsx';
import { useCustomerFormats } from '../i18n/format.ts';
import { pendingReservationAttempt } from '../shop/reservation-attempt.ts';
import { createReservation, useStock } from '../shop/index.ts';
import { cartKey, options, readCart, saveCart, type CartItem } from '../shop/cart.ts';

type Contact = { name: string; phone: string; email: string };
type Errors = Partial<Record<keyof Contact, string>>;
const contactFields = ['name', 'phone', 'email'] as const;
const blank = { name: '', phone: '', email: '' };

function validate(contact: Contact): Errors {
  return {
    name: !contact.name.trim() || contact.name.trim().length > 100 ? 'nameInvalid' : undefined,
    phone: validMobile(contact.phone.trim()) ? undefined : 'phoneInvalid',
    email: !contact.email.trim() || validEmail(contact.email) ? undefined : 'emailInvalid',
  };
}

export function CartDrawer({
  open,
  close,
  items,
  customer,
}: {
  open: boolean;
  close(): void;
  items: CartItem[];
  customer?: CustomerProfile | null;
}) {
  const { t, i18n } = useTranslation(['cart', 'shell']);
  const { locale: numberLocale, sizeDescription } = useCustomerFormats();
  const cache = useQueryClient();
  const catalog = useCatalog(open && items.length > 0);
  const stock = useStock(open && items.length > 0);
  const pieces = new Map(catalog.data?.map((piece) => [piece.slug, piece]));
  const ref = useRef<HTMLDialogElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [receipt, setReceipt] = useState<{
    ref: string;
    code: string;
    greeting: string;
    count: number;
    when: (typeof options)[number]['receipt'];
  } | null>(null);
  const [contact, setContact] = useState<Contact>(blank);
  const [errors, setErrors] = useState<Errors>({});
  const [removed, setRemoved] = useState<CartItem>();
  const [pending, setPending] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(pendingReservationAttempt);
  const [error, setError] = useState('');
  const [conflicts, setConflicts] = useState<string[]>([]);
  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    const trigger = document.activeElement;
    setReceipt(null);
    setErrors({});
    setError('');
    setConflicts([]);
    setRemoved(undefined);
    el.showModal();
    return () => {
      if (el.open) el.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [open]);
  useEffect(() => {
    if (customer)
      setContact((current) => ({
        name: current.name || customer.name,
        phone: current.phone || customer.phone,
        email: current.email || customer.email,
      }));
  }, [customer]);
  useEffect(() => {
    if (receipt) done.current?.focus();
  }, [receipt]);

  const total = items.reduce((sum, item) => sum + item.qty, 0);
  const capacity = (row: CartItem) =>
    stock.data ? (stock.data[row.slug]?.[row.storeId]?.[row.size] ?? 0) : undefined;
  const invalidLines = items
    .filter((row) => {
      const count = capacity(row);
      return count !== undefined && row.qty > count;
    })
    .map(cartKey);

  function changeQuantity(row: CartItem, quantity: number) {
    const key = cartKey(row);
    saveCart(readCart().map((line) => (cartKey(line) === key ? { ...line, qty: quantity } : line)));
    setConflicts((current) => current.filter((value) => value !== key));
  }

  function remove(row: CartItem) {
    setRemoved(row);
    saveCart(readCart().filter((line) => cartKey(line) !== cartKey(row)));
  }

  function undo() {
    if (!removed) return;
    const lines = readCart();
    const existing = lines.find((line) => cartKey(line) === cartKey(removed));
    if (!existing) saveCart([...lines, removed]);
    else {
      const combined = existing.qty + removed.qty;
      changeQuantity(
        existing,
        Math.max(existing.qty, Math.min(capacity(existing) ?? combined, combined)),
      );
    }
    setRemoved(undefined);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !items.length || (!retryAttempt && invalidLines.length) || conflicts.length)
      return;
    const invalid = validate(contact);
    setErrors(invalid);
    if (Object.values(invalid).some(Boolean)) return;
    const data = new FormData(event.currentTarget);
    const when = options.find((option) => option.value === data.get('when'));
    if (!when) return;
    const locale = data.get('locale') === 'es' ? 'es' : 'en';
    const { name, phone, email } = contact;
    setPending(true);
    setError('');
    try {
      const result = await createReservation({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        when: when.value,
        locale,
        items: items.map(({ slug, size, storeId, qty }) => ({ slug, size, storeId, qty })),
      });
      setReceipt({
        ...result,
        greeting: ', ' + name.trim().split(/\s+/)[0],
        count: total,
        when: when.receipt,
      });
      const reserved = new Map(items.map((line) => [cartKey(line), line.qty]));
      saveCart(
        readCart().flatMap((row) => {
          const qty = row.qty - (reserved.get(cartKey(row)) ?? 0);
          return qty > 0 ? [{ ...row, qty }] : [];
        }),
      );
      void cache.invalidateQueries({ queryKey: ['web', 'stock'] });
      void cache.invalidateQueries({ queryKey: ['web', 'account'] });
    } catch (failure) {
      if (
        failure instanceof WebError &&
        (failure.code === 'STOCK_CONFLICT' || failure.status === 409)
      ) {
        const affected = items
          .filter((_, index) =>
            Object.keys(failure.fields).some(
              (key) => key === 'items.' + index || key.startsWith('items.' + index + '.'),
            ),
          )
          .map(cartKey);
        const refreshed = await stock.refetch();
        setConflicts(
          affected.filter(
            (key) =>
              !refreshed.data ||
              items.some(
                (row) =>
                  cartKey(row) === key &&
                  row.qty > (refreshed.data?.[row.slug]?.[row.storeId]?.[row.size] ?? 0),
              ),
          ),
        );
        setError('stockConflict');
      } else {
        if (failure instanceof WebError) {
          setErrors(
            Object.fromEntries(
              contactFields
                .filter((field) => failure.fields[field])
                .map((field) => [field, field + 'Invalid']),
            ),
          );
        }
        setError('error');
      }
    } finally {
      setRetryAttempt(pendingReservationAttempt());
      setPending(false);
    }
  }

  return (
    <dialog
      className={'cart' + (open ? ' is-open' : '')}
      aria-label={t('title')}
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) close();
      }}
      onClick={(event) => {
        if (
          !pending &&
          event.target === ref.current &&
          event.clientX < ref.current!.getBoundingClientRect().left
        )
          close();
      }}
    >
      <div className="cart-head">
        <h2>
          {t('title')} <span className="muted">({total})</span>
        </h2>
        <button aria-label={t('close')} disabled={pending} onClick={close}>
          <Icon name="close" size={22} />
        </button>
      </div>
      {receipt ? (
        <div className="cart-done">
          <span className="cart-done-mark">
            <Icon name="check" size={22} />
          </span>
          <h3 ref={done} tabIndex={-1}>
            {t('reserved')}
          </h3>
          <p role="status">{t('receipt', { ...receipt, when: t(receipt.when) })}</p>
          <a
            className="link-under small"
            href={'/reservations?' + new URLSearchParams({ ref: receipt.ref, code: receipt.code })}
          >
            {t('check')}
          </a>
          <button className="btn-outline" onClick={close}>
            {t('keep')}
          </button>
        </div>
      ) : (
        <>
          <p className="cart-where micro">
            <Icon name="store" size={14} /> {t('only')}
          </p>
          <div className="cart-scroll">
            {Boolean(items.length) && stock.isPending && <Skeleton count={1} />}
            {catalog.isError && (
              <Retry message={t('catalogError')} run={() => void catalog.refetch()} />
            )}
            {stock.isError && <Retry message={t('stockError')} run={() => void stock.refetch()} />}
            <ul className="cart-items">
              {items.map((item) => {
                const key = cartKey(item);
                const max = capacity(item);
                const name =
                  pieces.get(item.slug)?.name ??
                  t('merchandise:pieces.' + item.slug + '.name', { defaultValue: item.name });
                const size = sizeDescription(item.size);
                return (
                  <li key={key}>
                    <a href={'/product/' + item.slug} aria-label={name}>
                      <Photograph src={item.image} alt="" width="84" height="112" />
                    </a>
                    <div>
                      <p className="ci-name">{name}</p>
                      <p className="ci-meta">
                        {item.brand} ·{' '}
                        {pieces.get(item.slug)?.color ??
                          t('merchandise:pieces.' + item.slug + '.color', {
                            defaultValue: item.color,
                          })}{' '}
                        · {size}
                        {item.qty > 1 && ' · ×' + item.qty}
                      </p>
                      <div
                        className="cart-quantity"
                        role="group"
                        aria-label={t('quantityFor', { name, size })}
                      >
                        <button
                          type="button"
                          className="btn-outline"
                          aria-label={t('fewer')}
                          disabled={pending || item.qty <= 1}
                          onClick={() => changeQuantity(item, item.qty - 1)}
                        >
                          −
                        </button>
                        <span role="status">{item.qty}</span>
                        <button
                          type="button"
                          className="btn-outline"
                          aria-label={t('more')}
                          disabled={pending || max === undefined || item.qty >= max}
                          onClick={() => changeQuantity(item, item.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                      {(invalidLines.includes(key) || conflicts.includes(key)) && (
                        <p className="web-validation small" role="alert">
                          {t('lineConflict')}
                        </p>
                      )}
                      <button
                        type="button"
                        className="ci-remove"
                        disabled={pending}
                        onClick={() => remove(item)}
                      >
                        {t('remove')}
                      </button>
                    </div>
                    <p className="ci-price">
                      <Price locale={numberLocale} amount={item.price * item.qty} />
                    </p>
                  </li>
                );
              })}
            </ul>
            {removed && (
              <Toast>
                {t('lineRemoved')}{' '}
                <button type="button" className="link-under" disabled={pending} onClick={undo}>
                  {t('undo')}
                </button>
              </Toast>
            )}
            {!items.length && (
              <div className="cart-empty">
                <p>{t('empty')}</p>
                <a className="link-arrow" href="/shop">
                  {t('browse')}
                  <Icon name="arrowRight" size={16} />
                </a>
              </div>
            )}
          </div>
          {!!items.length && (
            <form className="cart-foot" onSubmit={submit} noValidate aria-busy={pending}>
              <FormSummary errors={Object.values(errors).map((value) => value && t(value))} />
              <div className="cart-sub">
                <span>{t('subtotal')}</span>
                <Price
                  locale={numberLocale}
                  amount={items.reduce((sum, item) => sum + item.qty * item.price, 0)}
                />
              </div>
              <p className="small muted">{t('payment')}</p>
              <fieldset className="cart-when" disabled={pending}>
                <legend className="micro">{t('collect')}</legend>
                {options.map((option, index) => (
                  <label key={option.value}>
                    <input
                      type="radio"
                      name="when"
                      value={option.value}
                      defaultChecked={index === 0}
                    />
                    <span>
                      {t(option.label)}
                      <small>{t(option.detail)}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <fieldset className="cart-fields" disabled={pending}>
                {contactFields.map((field) => (
                  <Field key={field} label={t(field)} error={errors[field] && t(errors[field])}>
                    {(props) => (
                      <input
                        {...props}
                        name={field}
                        type={field === 'phone' ? 'tel' : field === 'email' ? 'email' : 'text'}
                        required={field !== 'email'}
                        autoComplete={field === 'phone' ? 'tel' : field}
                        value={contact[field]}
                        onChange={(event) => {
                          setContact({ ...contact, [field]: event.target.value });
                          setErrors((current) => ({ ...current, [field]: undefined }));
                        }}
                        onBlur={() =>
                          setErrors((current) => ({
                            ...current,
                            [field]: validate(contact)[field],
                          }))
                        }
                      />
                    )}
                  </Field>
                ))}
                <Field label={t('shell:language')}>
                  {(props) => (
                    <select
                      {...props}
                      name="locale"
                      value={i18n.language}
                      onChange={(event) => void i18n.changeLanguage(event.target.value)}
                    >
                      <option value="en">{t('shell:english')}</option>
                      <option value="es">{t('shell:spanish')}</option>
                    </select>
                  )}
                </Field>
              </fieldset>
              {error && <p role="alert">{t(error)}</p>}
              <button
                className="btn"
                type="submit"
                disabled={
                  pending || Boolean((!retryAttempt && invalidLines.length) || conflicts.length)
                }
              >
                {t(pending ? 'submitting' : 'submit')}
              </button>
            </form>
          )}
        </>
      )}
    </dialog>
  );
}
