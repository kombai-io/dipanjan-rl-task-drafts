import type { ReactNode } from 'react';
import { Select } from '@st/ui';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ShopEvent } from '@st/shared/contracts/catalog';
import type { OfficePost } from '@st/shared/contracts/office-catalog';

export const topics = ['style', 'shop', 'journal'] as const;
export const eventKinds = ['fittings', 'wine', 'shop', 'closures'] as const;
const groupPatterns = {
  style: /wool|knit|coat|silk|how to wear|styling|fitting|colour|color|layer/i,
  shop: /opened|shop|bar|red hook|greenpoint|fort greene|opening|brooklyn/i,
};

export function journalTopic(post: OfficePost) {
  const text = post.slug + ' ' + post.title;
  if (groupPatterns.style.test(text)) return 'style';
  if (groupPatterns.shop.test(text)) return 'shop';
  return 'journal';
}

export function eventKind(event: ShopEvent) {
  if (!event.shopId || /^closed/i.test(event.title)) return 'closures';
  if (/wine|tasting|glass|bar|records/i.test(event.title)) return 'wine';
  if (/fit|styling|tailor|hem/i.test(event.title)) return 'fittings';
  return 'shop';
}

export function useEditorialFilters(keys: string[]) {
  const [params, setParams] = useSearchParams();
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next, { replace: true, preventScrollReset: true });
  }
  function clear() {
    const next = new URLSearchParams(params);
    [...keys, 'page'].forEach((key) => next.delete(key));
    setParams(next, { replace: true });
  }
  function pageHref(page: number) {
    const next = new URLSearchParams(params);
    if (page > 1) next.set('page', String(page));
    else next.delete('page');
    return '?' + next;
  }
  return { params, update, clear, pageHref };
}

export function pageOf<T>(rows: T[], value: string | null, size = 12) {
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const requested = Number(value);
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const offset = (page - 1) * size;
  const result = rows.slice(offset, offset + size);
  return {
    result,
    page,
    pages,
    total,
    first: result.length ? offset + 1 : 0,
    last: offset + result.length,
  };
}

export function EditorialPager({
  data,
  href,
}: {
  data: { page: number; pages: number; total: number; first: number; last: number };
  href(page: number): string;
}) {
  const { t } = useTranslation(['public', 'catalog']);
  return (
    <nav className="editorial-pager wrap" aria-label={t('catalog:paging')}>
      <p className="micro" role="status">
        {t('catalog:range', { first: data.first, last: data.last, total: data.total })}
      </p>
      {data.pages > 1 && (
        <div>
          {data.page > 1 && (
            <Link className="btn-outline" to={href(data.page - 1)}>
              {t('catalog:previous')}
            </Link>
          )}
          {Array.from({ length: data.pages }, (_, index) => index + 1).map((page) => (
            <Link
              className="btn-outline"
              key={page}
              to={href(page)}
              aria-current={page === data.page ? 'page' : undefined}
              aria-label={t('catalog:page', { page, pages: data.pages })}
            >
              {page}
            </Link>
          ))}
          {data.page < data.pages && (
            <Link className="btn-outline" to={href(data.page + 1)}>
              {t('catalog:next')}
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}

export function EditorialFilter({
  label,
  value,
  children,
  update,
}: {
  label: string;
  value: string;
  children: ReactNode;
  update(value: string): void;
}) {
  return (
    <Select label={label} value={value} onChange={(event) => update(event.target.value)}>
      {children}
    </Select>
  );
}

export function EditorialEmpty({
  kind,
  reset,
  alternate,
}: {
  kind: string;
  reset?: () => void;
  alternate: ReactNode;
}) {
  const { t } = useTranslation('public');
  return (
    <div className="editorial-empty wrap">
      <p>{t(kind)}</p>
      {reset ? (
        <button type="button" className="link-under" onClick={reset}>
          {t('clearEditorialFilters')}
        </button>
      ) : (
        alternate
      )}
    </div>
  );
}
