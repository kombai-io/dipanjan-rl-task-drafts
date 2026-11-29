import { useSearchParams } from 'react-router-dom';
import type { SizingPage } from '@st/shared/contracts/sizing';
import { PublicPage, PublicLink, usePublicLocale } from './page.tsx';
import { useEditorial } from './editorial-query.ts';
import { EditorialFilter } from './EditorialFilters.tsx';
import { SizeChart } from '../product/size-guide.tsx';
import { Retry, Skeleton } from '../feedback.tsx';
import { routes } from '../../routes.ts';
export function SizeGuideHub() {
  const { t, locale } = usePublicLocale();
  const [params, setParams] = useSearchParams();
  const brand = params.get('brand') || '';
  const query = useEditorial<SizingPage>(
    'size-guide' + (brand ? '?brand=' + encodeURIComponent(brand) : ''),
  );
  const chart = query.data?.chart;
  const footwear = chart ? chart.kind === 'shoes' : params.get('kind') === 'shoes';
  const selected = query.data?.labels.find((label) => label.id === brand);
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <PublicPage title={t('product:sizeGuide')}>
      <section className="wrap public-heading">
        <h1 className="h-page">{t('product:sizeGuide')}</h1>
        <p>{t('guideIntro')}</p>
      </section>
      <div className="wrap public-article size-guide-hub">
        {query.isPending && <Skeleton count={2} />}
        {query.isError && (
          <Retry message={t('guideUnavailable')} run={() => void query.refetch()} />
        )}
        {query.data && (
          <EditorialFilter label={t('guideLabel')} value={brand} update={(v) => change('brand', v)}>
            <option value="">{t('generalChart')}</option>
            {query.data.labels.map((label) => (
              <option key={label.id} value={label.id}>
                {label.name}
              </option>
            ))}
          </EditorialFilter>
        )}
        <section aria-live="polite">
          <h2 className="h-section">
            {chart && selected ? t('guideFor', { label: selected.name }) : t('generalChart')}
          </h2>
          {query.data && brand && !chart && <p>{t('guideFallback')}</p>}
          {chart && <p>{chart.notes[locale]}</p>}
          {!chart && (
            <EditorialFilter
              label={t('guideType')}
              value={footwear ? 'shoes' : 'clothing'}
              update={(v) => change('kind', v)}
            >
              <option value="clothing">{t('guideClothing')}</option>
              <option value="shoes">{t('guideShoes')}</option>
            </EditorialFilter>
          )}
          <SizeChart chart={chart} footwear={footwear} />
        </section>
        <PublicLink href={routes.url('article', { slug: 'sizing' })}>{t('guideHelp')}</PublicLink>
      </div>
    </PublicPage>
  );
}
