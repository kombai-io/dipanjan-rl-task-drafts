import { Photograph } from '@st/ui';
import { routes } from '../../routes.ts';
import { Fragment, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from '@st/ui';
import { storeText } from '@st/shared/naming';
import { shopOn, useStock, useStoreId } from '../../shop/index.ts';
import { Card } from './Card.tsx';
import { PageMeta } from '../../layout/PageMeta.tsx';
import { usePublicCollection } from '../public/editorial-query.ts';
import { useProductCopy } from './copy.ts';
import { useCustomerFormats } from '../../i18n/format.ts';
import {
  bySize,
  categoryGroups,
  categorySlugs,
  facetCounts,
  filterProducts,
  inPriceBand,
  localProducts,
  pageSize,
  slugify,
} from './listing.ts';
import { useCatalog, useSearch } from './query.ts';
import { Retry, Skeleton } from '../feedback.tsx';
import './listing.css';

type Mode = 'shop' | 'new' | 'collection' | 'brand' | 'search';
const categoryLabels: Record<string, string> = {
  Knitwear: 'knitwear',
  Outerwear: 'outerwear',
  Trousers: 'trousers',
  'Skirts & Dresses': 'skirts',
  'Shirts & Tops': 'shirts',
  Accessories: 'accessories',
};
const sortLabels: Record<string, string> = { new: 'newest', asc: 'lowHigh', desc: 'highLow' };
const priceBands = [
  ['0-200', 'under'],
  ['200-350', 'between'],
  ['350-99999', 'over'],
];
const featureTiles = [
  {
    before: 4,
    slug: 'cashmere-polo-jumper',
    image: 'editorial-hands.jpg',
    key: 'polo',
    style: 'tile-a',
  },
  {
    before: 10,
    slug: 'bias-cut-silk-skirt',
    image: 'editorial-window.jpg',
    key: 'silk',
    style: 'tile-b',
  },
];

export function Listing({ mode }: { mode: Mode }) {
  const { t, i18n } = useTranslation('catalog');
  const copy = useProductCopy();
  const { sizeLabel } = useCustomerFormats();
  const { slug = '' } = useParams();
  const [params, changeParams] = useSearchParams();
  const shop = useStoreId();
  const record = shopOn(shop);
  const labels = storeText(record);
  const es = i18n.resolvedLanguage === 'es';
  const shopAt = es
    ? t('shopAt', { name: record.name, address: record.shortAddress })
    : labels.shopAt;
  const pickup = es
    ? t(record.pickupRules.readyNextOpenDay ? 'pickupNext' : 'pickupWithin', {
        count: record.pickupRules.readyAfterHours,
        cutoff: record.pickupRules.sameDayCutoff,
      })
    : labels.pickup;
  const q = (params.get('q') ?? '').trim();
  const search = useSearch(q, shop, mode === 'search', { localize: false });
  const catalog = useCatalog(mode !== 'search', { localize: false });
  const liveStock = useStock(mode !== 'search');
  const collectionQuery = usePublicCollection(slug, mode === 'collection');
  const [expanded, expand] = useState(false);
  const [filtersOpen, toggleFilters] = useState(false);
  const [loose, setLoose] = useState(false);
  const categories = params.getAll('cat').filter((value) => Object.hasOwn(categoryGroups, value));
  const brands = params.getAll('brand');
  const sizes = params.getAll('size');
  const colours = params.getAll('colour');
  const prices = params
    .getAll('price')
    .filter((value) => priceBands.some(([band]) => band === value));
  const requestedSort = params.get('sort');
  const sort =
    requestedSort && ['asc', 'desc', 'new'].includes(requestedSort) ? requestedSort : 'featured';
  const pending =
    mode === 'search'
      ? search.isPending
      : catalog.isPending ||
        liveStock.isPending ||
        (mode === 'collection' && collectionQuery.isPending);
  const failed =
    mode === 'search'
      ? search.isError
      : catalog.isError || liveStock.isError || (mode === 'collection' && collectionQuery.isError);
  const products = mode === 'search' ? (search.data?.products ?? []) : (catalog.data ?? []);
  const stock = mode === 'search' ? (search.data?.stock ?? {}) : (liveStock.data ?? {});
  const collection = Object.hasOwn(categorySlugs, slug) ? categorySlugs[slug] : '';
  const collectionRecord = collectionQuery.data;
  const brand =
    mode === 'brand' ? products.find((piece) => slugify(piece.brand) === slug)?.brand : undefined;
  const scoped = products.filter((product) => {
    if (q && mode !== 'search') {
      const localized = copy.piece(product);
      const text = [
        product.name,
        localized.name,
        product.brand,
        product.color,
        localized.color,
        product.category,
        copy.book?.categories[product.category],
      ]
        .join(' ')
        .toLowerCase();
      if (!text.includes(q.toLowerCase())) return false;
    }
    if (mode === 'brand') return slugify(product.brand) === slug;
    if (mode === 'new') return product.isNew;
    if (mode === 'collection') {
      if (collectionRecord?.rule === 'new') return product.isNew;
      if (collectionRecord?.rule === 'manual')
        return collectionRecord.pieces.includes(product.slug);
      return collectionRecord?.categories.includes(product.category) ?? false;
    }
    return true;
  });
  const local = localProducts(scoped, stock, shop);
  const filters = { category: categories, brands, sizes, colours, price: prices, sort };
  const results = filterProducts(local, filters);
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const requested = Number(params.get('page'));
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  const heading = q
    ? t('searchTitle', { q })
    : mode === 'search'
      ? t('search')
      : ((collectionRecord
          ? es
            ? collectionRecord.spanishTitle
            : collectionRecord.title
          : brand) ??
        (brands.length === 1
          ? brands[0]
          : categories.length === 1
            ? t(categoryLabels[categories[0]])
            : slug === 'winter-edit'
              ? t('winterEdit')
              : collection
                ? t(categoryLabels[collection])
                : slug === 'cold-weather'
                  ? t('coldWeather')
                  : mode === 'new'
                    ? t('justIn')
                    : t('arrivals')));
  const colourLabels = new Map(
    local.map(({ product }) => [product.color, copy.piece(product).color]),
  );
  const matching = {
    category: facetCounts(results, (row) =>
      Object.keys(categoryGroups).filter((group) =>
        categoryGroups[group].includes(row.product.category),
      ),
    ),
    brands: facetCounts(results, (row) => [row.product.brand]),
    sizes: facetCounts(results, (row) => row.sizes),
    colours: facetCounts(results, (row) => [row.product.color]),
  };
  const allCategories = (row: (typeof local)[number]) =>
    Object.keys(categoryGroups).filter((group) =>
      categoryGroups[group].includes(row.product.category),
    );
  const facets = [
    {
      name: 'cat',
      label: 'category',
      counts: facetCounts(local, allCategories),
      matching: matching.category,
      chosen: categories,
      text: (value: string) => t(categoryLabels[value]),
    },
    {
      name: 'brand',
      label: 'brandFacet',
      counts: facetCounts(local, (row) => [row.product.brand]),
      matching: matching.brands,
      chosen: brands,
      text: (value: string) => value,
    },
    {
      name: 'size',
      label: 'sizeFacet',
      counts: facetCounts(local, (row) => row.sizes, bySize),
      matching: matching.sizes,
      chosen: sizes,
      text: sizeLabel,
    },
    {
      name: 'colour',
      label: 'colourFacet',
      counts: facetCounts(local, (row) => [row.product.color]),
      matching: matching.colours,
      chosen: colours,
      text: (value: string) => colourLabels.get(value) ?? value,
    },
    {
      name: 'price',
      label: 'price',
      counts: priceBands.map(([value]) => [value, 0] as [string, number]),
      matching: priceBands.map(
        ([value]) =>
          [value, results.filter((row) => inPriceBand(row.product.price, value)).length] as [
            string,
            number,
          ],
      ),
      chosen: prices,
      text: (value: string) => t(priceBands.find(([band]) => band === value)?.[1] ?? 'any'),
    },
  ];
  const activeFilters = facets.flatMap(({ name, chosen, text }) =>
    chosen.map((value) => ({ name, chosen, value, label: text(value) })),
  );
  const defaultView =
    mode === 'shop' && !q && !activeFilters.length && sort === 'featured' && page === 1 && !loose;

  function setQuery(key: string, values: string[]) {
    const next = new URLSearchParams(params);
    next.delete(key);
    if (key !== 'page') next.delete('page');
    values.filter(Boolean).forEach((value) => next.append(key, value));
    changeParams(next, { replace: key !== 'page', preventScrollReset: true });
  }
  function reset() {
    const next = new URLSearchParams(params);
    for (const key of ['cat', 'brand', 'size', 'colour', 'price', 'sort', 'page', 'q'])
      next.delete(key);
    changeParams(next, { replace: true });
  }
  function pageLink(pageNumber: number) {
    const next = new URLSearchParams(params);
    next.set('page', String(pageNumber));
    return '?' + next;
  }
  function toggleFacet(name: string, chosen: string[], value: string) {
    setQuery(
      name,
      chosen.includes(value) ? chosen.filter((item) => item !== value) : [...chosen, value],
    );
  }

  return (
    <>
      <PageMeta title={heading} />
      <nav className="crumbs micro wrap" aria-label={t('breadcrumb')}>
        <a href="/">Søren &amp; Thorne</a> / <a href="/shop">{t('women')}</a> /{' '}
        <span>{q ? t('searchCrumb', { q }) : heading}</span>
      </nav>
      <section className="intro">
        <h1 className="h-page">{heading}</h1>
        {mode === 'brand' && (
          <a className="link-under small" href={routes.paths.brands}>
            {t('shell:allBrands')}
          </a>
        )}
        {mode !== 'search' && (
          <div className={'intro-copy' + (expanded ? ' is-open' : '')}>
            <p>
              {t('intro')} <span className="intro-more">{t('introMore', { shopAt, pickup })}</span>
            </p>
            <button
              type="button"
              className="read-more"
              aria-expanded={expanded}
              onClick={() => expand(!expanded)}
            >
              <Icon name={expanded ? 'minus' : 'plus'} size={12} />{' '}
              {t(expanded ? 'readLess' : 'readMore')}
            </button>
          </div>
        )}
        <div className="pills" role="group" aria-label={t('category')}>
          <button
            className="pill"
            aria-pressed={!categories.length}
            onClick={() => setQuery('cat', [])}
          >
            {t('all')}
          </button>
          {Object.keys(categoryGroups).map((value) => (
            <button
              key={value}
              className="pill"
              aria-pressed={categories.includes(value)}
              onClick={() => toggleFacet('cat', categories, value)}
            >
              {t(categoryLabels[value])}
            </button>
          ))}
        </div>
      </section>
      <div className="toolbar wrap" id="catalog-toolbar">
        <div className="tb-left">
          <button
            className="btn-outline"
            aria-expanded={filtersOpen}
            aria-controls="filters"
            onClick={() => toggleFilters(!filtersOpen)}
          >
            {activeFilters.length ? t('filterCount', { count: activeFilters.length }) : t('filter')}{' '}
            <Icon name="plus" size={14} />
          </button>
          <label className="sort">
            <span className="btn-outline">
              {sort === 'featured' ? t('sort') : t('sortChosen', { label: t(sortLabels[sort]) })}{' '}
              <Icon name="sort" size={14} />
            </span>
            <select
              value={sort}
              onChange={(event) => setQuery('sort', [event.target.value])}
              aria-label={t('sort')}
            >
              <option value="featured">{t('featured')}</option>
              <option value="new">{t('newest')}</option>
              <option value="asc">{t('lowHigh')}</option>
              <option value="desc">{t('highLow')}</option>
            </select>
          </label>
          <span className="micro" aria-live="polite">
            {pending ? t('loading') : !failed ? t('item', { count: results.length }) : ''}
          </span>
        </div>
        <div className="tb-right">
          <button
            className="view-btn small"
            onClick={() => setLoose(!loose)}
            aria-pressed={loose}
            aria-label={t('density')}
          >
            {t('view')} <Icon name="grid" size={14} />
          </button>
        </div>
      </div>
      {activeFilters.length > 0 && (
        <div className="wrap filter-chips" aria-label={t('activeFilters')}>
          {activeFilters.map(({ name, chosen, value, label }) => (
            <button
              type="button"
              className="pill"
              key={name + value}
              aria-label={t('removeFilter', { label })}
              onClick={() => toggleFacet(name, chosen, value)}
            >
              {label} <Icon name="close" size={12} />
            </button>
          ))}
          <button type="button" className="small link-under" onClick={reset}>
            {t('clearAll')}
          </button>
        </div>
      )}
      <div className="filters wrap" id="filters" hidden={!filtersOpen}>
        {facets.map(({ name, label, counts, matching, chosen, text }) => {
          const values = [...new Set([...counts.map(([value]) => value), ...chosen])];
          const displayed = new Map(matching);
          return (
            <fieldset key={name}>
              <legend className="micro">{t(label)}</legend>
              <div className={name === 'size' ? 'f-sizes' : 'f-list'}>
                {name === 'price' && (
                  <button
                    type="button"
                    className="chk"
                    aria-pressed={!chosen.length}
                    onClick={() => setQuery(name, [])}
                  >
                    {t('any')}
                  </button>
                )}
                {values.map((value) => (
                  <label key={value} className={name === 'size' ? 'sz' : 'chk'}>
                    <input
                      type="checkbox"
                      name={name}
                      value={value}
                      checked={chosen.includes(value)}
                      onChange={() => toggleFacet(name, chosen, value)}
                    />
                    <span>
                      {text(value)} <small className="muted">({displayed.get(value) ?? 0})</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
        <div className="f-actions">
          <button type="button" className="small link-under" onClick={reset}>
            {t('clearAll')}
          </button>
        </div>
      </div>
      {mode === 'search' && search.isError && (
        <div className="wrap">
          <Retry message={t('unavailable')} run={() => void search.refetch()} />
        </div>
      )}
      {mode !== 'search' && catalog.isError && (
        <div className="wrap">
          <Retry message={t('unavailable')} run={() => void catalog.refetch()} />
        </div>
      )}
      {mode !== 'search' && liveStock.isError && (
        <div className="wrap">
          <Retry message={t('stockUnavailable')} run={() => void liveStock.refetch()} />
        </div>
      )}
      {mode === 'collection' && collectionQuery.isError && (
        <div className="wrap">
          <Retry message={t('collectionUnavailable')} run={() => void collectionQuery.refetch()} />
        </div>
      )}
      {pending && !visible.length && (
        <div className="wrap">
          <Skeleton kind="grid" count={8} />
        </div>
      )}
      {!pending && !failed && !results.length && (
        <div className="empty wrap">
          {mode === 'search' && q && !activeFilters.length ? (
            <>
              <p className="h-section">{t('searchEmpty', { q })}</p>
              <a className="link-under" href={routes.paths.newIn}>
                {t('justIn')}
              </a>
            </>
          ) : (
            <>
              <p className="h-section">{t('empty')}</p>
              <p className="muted">{t('emptyNote')}</p>
              <button className="btn-outline" onClick={reset}>
                {t('clear')}
              </button>
            </>
          )}
        </div>
      )}
      {Boolean(visible.length) && (
        <section className={'catalog-grid' + (loose ? ' is-loose' : '')} aria-label={t('products')}>
          {visible.map(({ product, levels }, index) => (
            <Fragment key={product.slug}>
              <Card product={copy.piece(product)} quantities={levels} eager={index < 4} />
              {defaultView &&
                featureTiles
                  .filter(
                    (tile) =>
                      tile.before === index + 1 &&
                      visible.some((row) => row.product.slug === tile.slug),
                  )
                  .map((tile) => (
                    <a
                      key={tile.slug}
                      className={'tile ' + tile.style}
                      href={'/product/' + tile.slug}
                    >
                      <Photograph
                        src={'/images/editorial/' + tile.image}
                        alt={t(tile.key + 'Alt')}
                        width="1350"
                        height="1800"
                        loading="lazy"
                      />
                      <div className="tile-cap">
                        <p className="micro">{t(tile.key + 'Brand')}</p>
                        <p className="tile-h">{t(tile.key + 'Title')}</p>
                        <span className="link-under">{t(tile.key + 'Link')}</span>
                      </div>
                    </a>
                  ))}
            </Fragment>
          ))}
        </section>
      )}
      {Boolean(results.length) && (
        <nav className="catalog-paging wrap" aria-label={t('paging')}>
          <span className="micro" aria-live="polite">
            {t('range', {
              first: (page - 1) * pageSize + 1,
              last: (page - 1) * pageSize + visible.length,
              total: results.length,
            })}
          </span>
          {page > 1 && (
            <Link className="btn-outline" to={pageLink(page - 1)}>
              {t('previous')}
            </Link>
          )}
          {pages > 1 &&
            Array.from({ length: pages }, (_, index) => index + 1).map((value) => (
              <Link
                key={value}
                className="btn-outline"
                to={pageLink(value)}
                aria-current={page === value ? 'page' : undefined}
                aria-label={t('page', { page: value, pages })}
              >
                {value}
              </Link>
            ))}
          {page < pages && (
            <Link className="btn-outline" to={pageLink(page + 1)}>
              {t('next')}
            </Link>
          )}
        </nav>
      )}
      {mode !== 'search' && (
        <section className="shop-note wrap">
          <div>
            <p className="micro">{t('pickupOnly')}</p>
            <p>{t('pickupNote', { shopAt })}</p>
          </div>
          <a className="link-arrow small" href="/#visit">
            {t('pickupHow')} <Icon name="arrowRight" size={14} />
          </a>
        </section>
      )}
    </>
  );
}
