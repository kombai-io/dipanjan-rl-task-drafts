import { Link } from 'react-router-dom';
import type { DirectoryPage } from '@st/shared/contracts/directory';
import { routes } from '../../routes.ts';
import { PublicPage, PublicLink, usePublicLocale } from './page.tsx';
import { useEditorial } from './editorial-query.ts';
import { EditorialFilter, EditorialEmpty, useEditorialFilters } from './EditorialFilters.tsx';
import { Retry, Skeleton } from '../feedback.tsx';

export function BrandDirectory() {
  const { t, locale } = usePublicLocale();
  const filters = useEditorialFilters(['country', 'category']);
  const country = filters.params.get('country') ?? '',
    category = filters.params.get('category') ?? '';
  const params = new URLSearchParams({
    country,
    category,
    page: filters.params.get('page') || '1',
  });
  const query = useEditorial<DirectoryPage>('brands?' + params);
  const regions = new Intl.DisplayNames([locale], { type: 'region' });
  const categoryName = (key: string) => t('merchandise:categories.' + key);
  const data = query.data;
  const groups = new Map<string, DirectoryPage['rows']>();
  for (const row of data?.rows ?? []) {
    const letter = row.name.charAt(0).toLocaleUpperCase(locale);
    const group = groups.get(letter) ?? [];
    group.push(row);
    groups.set(letter, group);
  }
  return (
    <PublicPage title={t('brandDirectory')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('brandDirectory')}</h1>
        <p>{t('directoryIntro')}</p>
        <PublicLink href={routes.paths.sizeGuide}>{t('product:sizeGuide')}</PublicLink>
      </section>
      <div className="wrap">
        {query.isPending && <Skeleton />}
        {query.isError && (
          <Retry message={t('directoryUnavailable')} run={() => void query.refetch()} />
        )}
        {data && (
          <>
            <div className="editorial-filters">
              <EditorialFilter
                label={t('brandCountry')}
                value={country}
                update={(next) => filters.update('country', next)}
              >
                <option value="">{t('allCountries')}</option>
                {data.countries.map((code) => (
                  <option key={code} value={code}>
                    {regions.of(code)}
                  </option>
                ))}
              </EditorialFilter>
              <EditorialFilter
                label={t('catalog:category')}
                value={category}
                update={(next) => filters.update('category', next)}
              >
                <option value="">{t('allLabelCategories')}</option>
                {data.categories.map((name) => (
                  <option key={name} value={name}>
                    {categoryName(name)}
                  </option>
                ))}
              </EditorialFilter>
            </div>
            {!data.total && (
              <EditorialEmpty
                kind={data.unfilteredTotal ? 'directoryNoMatches' : 'directoryEmpty'}
                reset={country || category ? filters.clear : undefined}
                alternate={<PublicLink href={routes.paths.shop}>{t('goHome')}</PublicLink>}
              />
            )}
            {groups.size > 0 && (
              <nav className="directory-letters" aria-label={t('jumpToLetter')}>
                {[...groups.keys()].map((letter) => (
                  <a key={letter} href={'#label-' + letter}>
                    {letter}
                  </a>
                ))}
              </nav>
            )}
            {[...groups].map(([letter, labels]) => (
              <section
                className="directory-section"
                key={letter}
                aria-labelledby={'label-' + letter}
              >
                <h2 className="h-section" id={'label-' + letter}>
                  {letter}
                </h2>
                <ul>
                  {labels.map((label) => (
                    <li key={label.id}>
                      <h3>
                        {label.online ? (
                          <Link className="link-under" to={routes.url('brand', { slug: label.id })}>
                            {label.name}
                          </Link>
                        ) : (
                          <>
                            {label.name}{' '}
                            <span className="directory-tag micro">{t('home:inShop')}</span>
                          </>
                        )}
                      </h3>
                      <p className="micro">
                        {label.city} · {regions.of(label.country)}
                      </p>
                      {label.note && <p>{locale === 'es' ? label.spanishNote : label.note}</p>}
                      {label.categories.length > 0 && (
                        <p className="small">{label.categories.map(categoryName).join(' · ')}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {data.total > data.pageSize && (
              <nav aria-label={t('catalog:paging')}>
                {data.page > 1 && (
                  <Link to={filters.pageHref(data.page - 1)}>{t('catalog:previous')}</Link>
                )}
                {data.page * data.pageSize < data.total && (
                  <Link to={filters.pageHref(data.page + 1)}>{t('catalog:next')}</Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </PublicPage>
  );
}
