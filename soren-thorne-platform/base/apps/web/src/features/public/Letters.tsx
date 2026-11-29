import { useParams } from 'react-router-dom';
import { Input } from '@st/ui';
import {
  editionPath,
  type LetterArchive,
  type PublicLetter,
} from '@st/shared/contracts/letter-archive';
import { routes } from '../../routes.ts';
import {
  PublicPage,
  PublicLink,
  MissingPublicPage,
  editorialDate,
  usePublicLocale,
} from './page.tsx';
import { EditorialPager, EditorialFilter, useEditorialFilters } from './EditorialFilters.tsx';
import { useEditorial, usePublicJournal } from './editorial-query.ts';
import { Retry, Skeleton } from '../feedback.tsx';
export function LetterArchivePage() {
  const { t, locale } = usePublicLocale();
  const filters = useEditorialFilters(['q', 'year']),
    year = filters.params.get('year') ?? '',
    q = filters.params.get('q') ?? '';
  const params = new URLSearchParams({ lang: locale, page: filters.params.get('page') || '1', q });
  if (year) params.set('year', year);
  const query = useEditorial<LetterArchive>('newsletter/archive?' + params);
  const page = query.data;
  return (
    <PublicPage title={t('letterArchive')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('letterArchive')}</h1>
        <p>{t('letterArchiveIntro')}</p>
        <div className="editorial-filters">
          <Input
            label={t('letterSearch')}
            type="search"
            maxLength={150}
            value={q}
            onChange={(e) => filters.update('q', e.target.value)}
          />
          <EditorialFilter
            label={t('letterYear')}
            value={year}
            update={(v) => filters.update('year', v)}
          >
            <option value="">{t('letterYears')}</option>
            {[...new Set([...(page?.years ?? []), ...(year ? [year] : [])])].map((y) => (
              <option key={y}>{y}</option>
            ))}
          </EditorialFilter>
        </div>
        {query.isPending && <Skeleton count={5} />}
        {query.isError && <Retry message={t('letterReadError')} run={() => void query.refetch()} />}
        {page && !page.rows.length && (
          <div role="status">
            <p>{t(page.unfiltered ? 'letterNoMatch' : 'letterEmpty')}</p>
            {q || year ? (
              <button type="button" className="btn-outline" onClick={filters.clear}>
                {t('letterClear')}
              </button>
            ) : (
              <PublicLink href={routes.paths.journal}>{t('journal')}</PublicLink>
            )}
          </div>
        )}
      </section>
      {page && page.rows.length > 0 && (
        <>
          <ol className="public-event-list wrap">
            {page.rows.map((row) => (
              <li key={row.id}>
                <a href={editionPath(row.id)}>
                  <time dateTime={row.sentAt}>
                    {editorialDate(row.sentAt.slice(0, 10), locale)}
                  </time>
                  <h2 className="h-section">{row.subject}</h2>
                </a>
              </li>
            ))}
          </ol>
          <EditorialPager data={page} href={filters.pageHref} />
        </>
      )}
    </PublicPage>
  );
}
export function LetterEdition() {
  const { id = '' } = useParams(),
    { locale, t } = usePublicLocale();
  const query = useEditorial<PublicLetter>(
    'newsletter/archive/' + encodeURIComponent(id) + '?lang=' + locale,
  );
  const journal = usePublicJournal();
  if (query.isSuccess && !query.data) return <MissingPublicPage />;
  const letter = query.data,
    title = letter?.subject ?? t('letterArchive');
  const post = letter
    ? journal.data?.find((entry) => [entry.title, entry.spanish.title].includes(letter.subject))
    : undefined;
  return (
    <PublicPage
      title={title}
      parent={{ label: t('letterArchive'), href: routes.paths.letterArchive }}
    >
      <article className="public-post public-article wrap">
        <header>
          <h1 className="h-page">{title}</h1>
          {letter && (
            <time dateTime={letter.sentAt}>
              {editorialDate(letter.sentAt.slice(0, 10), locale)}
            </time>
          )}
        </header>
        {query.isPending && <Skeleton count={3} />}
        {query.isError && <Retry message={t('letterReadError')} run={() => void query.refetch()} />}
        {letter && (
          <div className="public-body" lang={locale}>
            {letter.body.split(/\n\s*\n/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
        {post && (
          <PublicLink href={routes.url('post', { slug: post.slug })}>
            {t('letterPost', { title: locale === 'es' ? post.spanish.title : post.title })}
          </PublicLink>
        )}
        {letter && (letter.earlier || letter.later) && (
          <nav className="letter-neighbours" aria-label={t('letterNeighbours')}>
            {letter.earlier && (
              <a href={editionPath(letter.earlier.id)}>
                <span className="micro">{t('letterEarlier')}</span>
                <span>{letter.earlier.subject}</span>
              </a>
            )}
            {letter.later && (
              <a href={editionPath(letter.later.id)} className="letter-later">
                <span className="micro">{t('letterLater')}</span>
                <span>{letter.later.subject}</span>
              </a>
            )}
          </nav>
        )}
        <PublicLink href={routes.paths.letterArchive}>{t('letterArchive')}</PublicLink>
      </article>
    </PublicPage>
  );
}
