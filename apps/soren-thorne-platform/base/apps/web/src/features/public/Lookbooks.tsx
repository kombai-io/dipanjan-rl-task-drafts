import { Photograph } from '@st/ui';
import { useParams } from 'react-router-dom';
import type { Lookbook, PublicLook } from '@st/shared/contracts/lookbook';
import { routes } from '../../routes.ts';
import {
  PublicPage,
  PublicLink,
  MissingPublicPage,
  editorialDate,
  usePublicLocale,
} from './page.tsx';
import { useEditorial } from './editorial-query.ts';
import { Retry, Skeleton } from '../feedback.tsx';
type Cover = Pick<Lookbook, 'slug' | 'title' | 'intro'> & {
  cover: Lookbook['panels'][number];
  publishedAt: string;
};
export function LookbookIndex() {
  const { t, locale } = usePublicLocale();
  const query = useEditorial<Cover[]>('lookbooks');
  return (
    <PublicPage title={t('lookbooks')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('lookbooks')}</h1>
        {query.isPending && <Skeleton kind="product" count={2} />}
        {query.isError && <Retry message={t('lookbookError')} run={() => void query.refetch()} />}
        {query.data?.length === 0 && (
          <p>
            {t('lookbookEmpty')} <PublicLink href={routes.paths.journal}>{t('journal')}</PublicLink>
          </p>
        )}
      </section>
      <ul className="public-grid public-journal-grid wrap">
        {query.data?.map((book) => (
          <li key={book.slug}>
            <a className="public-card" href={routes.url('lookbook', { slug: book.slug })}>
              <Photograph
                src={book.cover.image}
                alt={book.cover.alt[locale]}
                width="900"
                height="1200"
                loading="lazy"
              />
              <time className="micro" dateTime={book.publishedAt}>
                {editorialDate(book.publishedAt.slice(0, 10), locale)}
              </time>
              <h2 className="h-section">{book.title[locale]}</h2>
              <p className="small muted">{book.intro[locale]}</p>
            </a>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}
export function LookbookArticle() {
  const { slug = '' } = useParams();
  const { t, locale } = usePublicLocale();
  const query = useEditorial<PublicLook>('lookbooks/' + encodeURIComponent(slug));
  if (query.isSuccess && !query.data) return <MissingPublicPage />;
  const book = query.data;
  const money = new Intl.NumberFormat(locale === 'es' ? 'es-US' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  const title = book?.title[locale] ?? t('lookbooks');
  return (
    <PublicPage title={title} parent={{ href: routes.paths.lookbooks, label: t('lookbooks') }}>
      <article className="public-post public-article lookbook-article wrap">
        <header>
          <h1 className="h-page">{title}</h1>
          {book && <p>{book.intro[locale]}</p>}
        </header>
        {query.isPending && <Skeleton kind="product" count={3} />}
        {query.isError && <Retry message={t('lookbookError')} run={() => void query.refetch()} />}
        {book && (
          <ol className="lookbook-panels">
            {book.panels.map((panel) => {
              const product = book.products[panel.piece];
              return (
                <li key={panel.piece}>
                  <figure>
                    <Photograph src={panel.image} alt={panel.alt[locale]} loading="lazy" />
                    <figcaption>
                      <p>{panel.caption[locale]}</p>
                      {product && (
                        <a
                          className="link-under"
                          href={routes.url('product', { slug: panel.piece })}
                        >
                          {product.name[locale]} · {money.format(product.price)}
                        </a>
                      )}
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ol>
        )}
        <PublicLink href={routes.paths.lookbooks}>{t('lookbooks')}</PublicLink>
      </article>
    </PublicPage>
  );
}
