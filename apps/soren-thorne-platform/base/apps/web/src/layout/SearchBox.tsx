import { useDeferredValue, useEffect, useId, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import { Icon, LoadingSkeleton } from '@st/ui';
import type { Product } from '@st/shared/contracts/catalog';
import { useProductCopy } from '../features/catalog/copy.ts';
import { checked, Retry } from '../features/feedback.tsx';

const historyKey = 'st-recent-searches';
type GroupName = 'products' | 'brands' | 'journal' | 'help' | 'events';
type Result = { title: string; href: string; subtitle?: string };
type Results = { products: Product[] } & Record<
  Exclude<GroupName, 'products'>,
  { slug: string; title: string }[]
>;

function recentSearches(): string[] {
  try {
    const entries: unknown = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    return Array.isArray(entries)
      ? entries.filter((value): value is string => typeof value === 'string').slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function SearchBox({ shop }: { shop: string }) {
  const { t, i18n } = useTranslation(['shell', 'catalog']);
  const copy = useProductCopy();
  const location = useLocation();
  const fromUrl = new URLSearchParams(location.search).get('q') ?? '';
  const id = useId();
  const [input, setInput] = useState(fromUrl);
  const [recent, setRecent] = useState(recentSearches);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  useEffect(() => setInput(fromUrl), [fromUrl]);
  const q = input.trim();
  const deferred = useDeferredValue(q);
  const lang = i18n.resolvedLanguage === 'es' ? 'es' : 'en';
  const at = now();
  const result = useQuery({
    queryKey: ['web', 'instant-search', deferred, shop, lang, localStamp(at)],
    enabled: open && deferred.length >= 2,
    retry: false,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }): Promise<Results> => {
      const params = new URLSearchParams({ q: deferred, shop, lang });
      return (
        await checked(await fetch(apiPath('/api/web/search/groups?' + params, at), { signal }))
      ).json();
    },
  });
  const data = q.length >= 2 ? result.data : undefined;
  const current = deferred === q && !result.isPlaceholderData;
  const loading = q.length >= 2 && !data && !result.isError;
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), 150);
    return () => clearTimeout(timer);
  }, [loading]);
  const groups: [string, Result[]][] = data
    ? [
        [
          'products',
          data.products
            .slice(0, 5)
            .map(copy.piece)
            .map((piece) => ({
              href: '/product/' + piece.slug,
              title: piece.name,
              subtitle: piece.brand,
            })),
        ],
        ...(['brands', 'journal', 'help', 'events'] as const).map((key): [string, Result[]] => [
          key,
          data[key].slice(0, 3).map((item) => ({
            href: '/' + key + '/' + item.slug,
            title: item.title,
          })),
        ]),
      ]
    : q.length < 2
      ? [
          [
            'recent',
            recent.map((title) => ({
              title,
              href: '/search?' + new URLSearchParams({ q: title }),
            })),
          ],
        ]
      : [];
  const options = groups.flatMap(([, entries]) => entries);
  const showing = open && (q.length >= 2 || options.length > 0);
  useEffect(() => {
    if (active >= 0 && showing)
      document.getElementById(id + '-' + active)?.scrollIntoView({ block: 'nearest' });
  }, [active, id, showing]);

  function remember(term: string) {
    if (!term) return;
    const next = [
      term,
      ...recent.filter((value) => value.toLowerCase() !== term.toLowerCase()),
    ].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem(historyKey, JSON.stringify(next));
    } catch {
      /* private mode */
    }
  }

  return (
    <form
      className="hdr-search"
      action="/search"
      role="search"
      onSubmit={() => remember(q)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <Icon name="search" size={16} />
      <input
        type="search"
        name="q"
        maxLength={200}
        placeholder={t('search')}
        aria-label={t('searchShop')}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showing}
        aria-controls={showing ? id : undefined}
        aria-activedescendant={showing && options[active] ? id + '-' + active : undefined}
        value={input}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setInput(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
            setActive(-1);
          }
          if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            if (options.length)
              setActive(
                (index) =>
                  (index + (event.key === 'ArrowDown' ? 1 : index < 0 ? 0 : -1) + options.length) %
                  options.length,
              );
          }
          if (event.key === 'Enter' && showing && options[active]) {
            event.preventDefault();
            remember(q.length >= 2 ? q : options[active].title);
            window.location.assign(options[active].href);
          }
        }}
      />
      {showing && (
        <div className="hdr-search-results">
          {loading && slow && (
            <LoadingSkeleton
              label={t('loadingState')}
              className="hdr-search-loading"
              visibleLabel={false}
            />
          )}
          {q.length >= 2 && result.isError && (
            <Retry message={t('catalog:unavailable')} run={() => void result.refetch()} />
          )}
          {data && current && !options.length && (
            <p role="status">
              {t('catalog:overlayEmpty')}{' '}
              <a className="link-under" href="/new">
                {t('newIn')}
              </a>
            </p>
          )}
          <div id={id} role="listbox" aria-label={t('catalog:searchResults')}>
            {groups.map(([name, entries]) =>
              entries.length ? (
                <div key={name} role="group" aria-label={t('catalog:group.' + name)}>
                  <p className="micro" aria-hidden="true">
                    {t('catalog:group.' + name)}
                  </p>
                  {entries.map((entry) => {
                    const index = options.indexOf(entry);
                    return (
                      <a
                        key={entry.href}
                        id={id + '-' + index}
                        role="option"
                        aria-selected={active === index}
                        href={entry.href}
                        tabIndex={-1}
                        onClick={() => remember(q.length >= 2 ? q : entry.title)}
                      >
                        {entry.title}
                        {entry.subtitle && <small>{entry.subtitle}</small>}
                      </a>
                    );
                  })}
                </div>
              ) : null,
            )}
          </div>
          {q.length >= 2 && (
            <button type="submit" className="link-under">
              {t('catalog:viewResults')}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
