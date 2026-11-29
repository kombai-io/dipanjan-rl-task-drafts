import { Photograph } from '@st/ui';
import { Fragment } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { routes } from '../../routes.ts';
import { HelpContact } from '../help/HelpContact.tsx';
import { usePublicJournal } from './editorial-query.ts';
import {
  MissingPublicPage,
  PublicLink,
  PublicPage,
  editorialDate,
  usePublicLocale,
} from './page.tsx';
import { Retry, Skeleton, Toast, webRequest } from '../feedback.tsx';
import type { OfficePost } from '@st/shared/contracts/office-catalog';
import {
  EditorialEmpty,
  EditorialFilter,
  EditorialPager,
  journalTopic,
  pageOf,
  topics,
  useEditorialFilters,
} from './EditorialFilters.tsx';
import './public.css';

const helpTopics = [
  'pickup',
  'trying-on',
  'paying',
  'returns',
  'access',
  'sizing',
  'care',
  'alterations',
  'gift-wrapping',
  'gift-cards',
  'accounts',
  'alerts',
  'bar',
  'events',
];
const helpBodies = import.meta.glob<string>(
  ['../../content/help/*.mdx', '../../content/help/es/*.mdx'],
  {
    eager: true,
    query: '?raw',
    import: 'default',
  },
);
const relatedTopics: Record<string, string[]> = {
  pickup: ['trying-on', 'paying', 'accounts'],
  'trying-on': ['pickup', 'sizing', 'access'],
  paying: ['pickup', 'returns', 'gift-cards'],
  returns: ['paying', 'care', 'alterations'],
  access: ['trying-on', 'pickup', 'events'],
  sizing: ['trying-on', 'alterations', 'care'],
  care: ['sizing', 'alterations', 'returns'],
  alterations: ['trying-on', 'sizing', 'care'],
  'gift-wrapping': ['gift-cards', 'pickup', 'paying'],
  'gift-cards': ['gift-wrapping', 'paying', 'returns'],
  accounts: ['pickup', 'alerts', 'returns'],
  alerts: ['accounts', 'pickup', 'sizing'],
  bar: ['events', 'access', 'pickup'],
  events: ['bar', 'access', 'trying-on'],
};

function articleSource(slug: string, locale: string) {
  const original = helpBodies['../../content/help/' + slug + '.mdx'];
  const localized =
    locale === 'es' ? helpBodies['../../content/help/es/' + slug + '.mdx'] : undefined;
  return { body: localized ?? original, language: localized ? 'es' : 'en' };
}

function searchable(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function HelpFeedback({ slug }: { slug: string }) {
  const { t } = usePublicLocale();
  const vote = useMutation({
    mutationFn: (helpful: boolean) =>
      webRequest('/help/' + encodeURIComponent(slug) + '/feedback', 'POST', { helpful }),
  });
  return (
    <fieldset
      className="help-feedback"
      disabled={vote.isPending || vote.isSuccess}
      aria-busy={vote.isPending}
    >
      <legend>{t('wasHelpful')}</legend>
      <div className="help-feedback-actions">
        {[true, false].map((helpful) => (
          <button
            key={String(helpful)}
            type="button"
            className="btn-outline"
            aria-pressed={vote.variables === helpful && !vote.isError}
            onClick={() => vote.mutate(helpful)}
          >
            {t(helpful ? 'helpfulYes' : 'helpfulNo')}
          </button>
        ))}
      </div>
      {vote.isSuccess && <Toast>{t('helpfulThanks')}</Toast>}
      {vote.isError && (
        <Retry message={t('helpfulFailed')} run={() => vote.mutate(vote.variables ?? false)} />
      )}
    </fieldset>
  );
}

function HelpNavigation({ selected }: { selected: string }) {
  const { t } = usePublicLocale();
  return (
    <nav className="public-help-nav" aria-label={t('helpTopics')}>
      <h2 className="h-section">{t('help')}</h2>
      <ul className="small">
        {helpTopics.map((topic) => (
          <li key={topic}>
            <a
              className="link-under"
              href={routes.url('article', { slug: topic })}
              aria-current={selected === topic ? 'page' : undefined}
            >
              {t('helpItems.' + topic + '.title')}
            </a>
          </li>
        ))}
      </ul>
      <HelpContact />
    </nav>
  );
}

export function Help() {
  const { t, locale } = usePublicLocale();
  const { hash, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const words = searchable(query.trim()).split(/\s+/).filter(Boolean);
  const topics = helpTopics.filter((item) => {
    const content = searchable(
      [
        item.replaceAll('-', ' '),
        t('helpItems.' + item + '.title'),
        t('helpItems.' + item + '.summary'),
        articleSource(item, locale).body,
      ].join(' '),
    );
    return words.every((word) => content.includes(word));
  });
  function searchFor(value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set('q', value);
    else next.delete('q');
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const topic = hash.slice(1);
  if (helpTopics.includes(topic))
    return <Navigate replace to={routes.url('article', { slug: topic }) + search} />;
  return (
    <PublicPage title={t('help')} description={t('helpDescription')}>
      <div className="public-help wrap">
        <aside className="public-help-nav">
          <h1 className="h-page">{t('help')}</h1>
          <HelpContact />
        </aside>
        <div>
          <label className="help-search">
            <span className="micro">{t('helpSearch')}</span>
            <input
              type="search"
              maxLength={200}
              value={query}
              onChange={(event) => searchFor(event.target.value)}
            />
          </label>
          {!!words.length && (
            <p role="status" className="small muted">
              {t('helpMatches', { count: topics.length })}
            </p>
          )}
          {!topics.length && (
            <div>
              <p>{t('helpEmpty')}</p>
              <button type="button" className="link-under" onClick={() => searchFor('')}>
                {t('clearHelpSearch')}
              </button>
            </div>
          )}
          <ul className="public-help-index">
            {topics.map((topic) => (
              <li key={topic}>
                <h2 className="h-section">
                  <a href={routes.url('article', { slug: topic })}>
                    {t('helpItems.' + topic + '.title')}
                  </a>
                </h2>
                <p className="muted">{t('helpItems.' + topic + '.summary')}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PublicPage>
  );
}

function InlineContent({ value }: { value: string }) {
  const linkPattern = /\[([^\]]+)\]\((\/[^)]+)\)/g;
  const parts = [];
  let start = 0;
  for (const match of value.matchAll(linkPattern)) {
    const [token, label, href] = match;
    const index = match.index;
    parts.push(
      <Fragment key={start}>
        {value.slice(start, index)}
        <a className="link-under" href={href}>
          {label}
        </a>
      </Fragment>,
    );
    start = index + token.length;
  }
  return (
    <>
      {parts}
      {value.slice(start)}
    </>
  );
}

function HelpBody({ source }: { source: string }) {
  return (
    <>
      {source
        .trim()
        .split(/\n\s*\n/)
        .map((block, index) => {
          if (!block.startsWith('|'))
            return (
              <p key={index}>
                <InlineContent value={block.replace(/\n/g, ' ')} />
              </p>
            );
          const [columns, , ...data] = block.split('\n').map((row) =>
            row
              .split('|')
              .slice(1, -1)
              .map((value) => value.trim()),
          );
          return (
            <div className="public-table-scroll" key={index}>
              <table className="public-size-table small">
                <thead>
                  <tr>
                    {columns.map((value, column) => (
                      <th key={column} scope="col">
                        {value}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map(([label, ...values]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {values.map((value, column) => (
                        <td key={column}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
    </>
  );
}

export function HelpArticle() {
  const { t, locale } = usePublicLocale();
  const { slug = '' } = useParams();
  if (!helpTopics.includes(slug)) return <MissingPublicPage />;
  const source = articleSource(slug, locale);
  const title = t('helpItems.' + slug + '.title');
  return (
    <PublicPage
      title={title}
      description={t('helpItems.' + slug + '.summary')}
      parent={{ label: t('help'), href: routes.paths.help }}
    >
      <div className="public-help wrap">
        <HelpNavigation selected={slug} />
        <article className="public-article">
          <header>
            <h1 className="h-page">{title}</h1>
            <p className="muted">{t('helpItems.' + slug + '.summary')}</p>
          </header>
          {source.language !== locale && <p className="small muted">{t('helpEnglishOnly')}</p>}
          <div className="public-body" lang={source.language}>
            <HelpBody source={source.body} />
          </div>
          <HelpFeedback key={slug} slug={slug} />
          <section className="help-related" aria-label={t('relatedHelp')}>
            <h2 className="h-section">{t('relatedHelp')}</h2>
            <ul>
              {relatedTopics[slug].map((topic) => (
                <li key={topic}>
                  <PublicLink href={routes.url('article', { slug: topic })}>
                    {t('helpItems.' + topic + '.title')}
                  </PublicLink>
                </li>
              ))}
            </ul>
          </section>
          <PublicLink href={routes.paths.help}>{t('allHelp')}</PublicLink>
        </article>
      </div>
    </PublicPage>
  );
}

function JournalTile({ post }: { post: OfficePost }) {
  const { locale } = usePublicLocale();
  const copy = locale === 'es' ? post.spanish : post;
  return (
    <li>
      <a className="public-card" href={routes.url('post', { slug: post.slug })}>
        <Photograph src={post.image} alt={copy.alt} width="900" height="1200" loading="lazy" />
        <time className="micro" dateTime={post.date}>
          {editorialDate(post.date, locale)}
        </time>
        <h2 className="h-section">{copy.title}</h2>
        <p className="small muted">{copy.summary}</p>
      </a>
    </li>
  );
}

export function Journal() {
  const { t } = usePublicLocale();
  const journal = usePublicJournal();
  const filters = useEditorialFilters(['category']);
  const topic = filters.params.get('category') ?? '';
  const selected = (journal.data ?? []).filter((post) => !topic || journalTopic(post) === topic);
  const pages = pageOf(selected, filters.params.get('page'));
  return (
    <PublicPage title={t('journal')} description={t('journalDescription')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('journal')}</h1>
        <PublicLink href={routes.paths.lookbooks}>{t('lookbooks')}</PublicLink>
        <div className="editorial-filters">
          <EditorialFilter
            label={t('journalCategory')}
            value={topic}
            update={(value) => filters.update('category', value)}
          >
            <option value="">{t('allCategories')}</option>
            {topics.map((category) => (
              <option key={category} value={category}>
                {t('category.' + category)}
              </option>
            ))}
          </EditorialFilter>
        </div>
        {journal.isPending && <Skeleton kind="grid" count={6} />}
        {journal.isError && (
          <Retry message={t('journalUnavailable')} run={() => void journal.refetch()} />
        )}
      </section>
      {journal.isSuccess && !selected.length && (
        <EditorialEmpty
          kind={topic ? 'journalNoMatches' : 'journalEmpty'}
          reset={topic ? filters.clear : undefined}
          alternate={<PublicLink href={routes.paths.home}>{t('home')}</PublicLink>}
        />
      )}
      {pages.result.length > 0 && (
        <>
          <ul className="public-grid public-journal-grid wrap">
            {pages.result.map((post) => (
              <JournalTile key={post.slug} post={post} />
            ))}
          </ul>
          <EditorialPager data={pages} href={filters.pageHref} />
        </>
      )}
    </PublicPage>
  );
}

export function JournalPost() {
  const { t, locale } = usePublicLocale();
  const { slug } = useParams();
  const journal = usePublicJournal();
  const post = journal.data?.find((entry) => entry.slug === slug);
  if (journal.isPending || journal.isError)
    return (
      <PublicPage title={t('journal')}>
        <section className="public-heading wrap">
          <h1 className="h-page">{t('journal')}</h1>
          {journal.isPending ? (
            <Skeleton kind="product" count={2} />
          ) : (
            <Retry message={t('journalUnavailable')} run={() => void journal.refetch()} />
          )}
        </section>
      </PublicPage>
    );
  if (!post) return <MissingPublicPage />;
  const copy = locale === 'es' ? post.spanish : post;
  const localized = locale === 'es' && Boolean(post.spanish.body?.length);
  const related = journal.data?.filter((item) => item.slug !== post.slug) ?? [];
  const sameTopic = related.filter((item) => journalTopic(item) === journalTopic(post));
  const recommendations = [
    ...sameTopic,
    ...related.filter((item) => !sameTopic.includes(item)),
  ].slice(0, 3);

  return (
    <PublicPage
      title={copy.title}
      description={copy.summary}
      parent={{ label: t('journal'), href: routes.paths.journal }}
    >
      <article className="public-article public-post wrap">
        <header>
          <p className="micro">
            <time dateTime={post.date}>{editorialDate(post.date, locale)}</time> · {post.author}
          </p>
          <h1 className="display">{copy.title}</h1>
          {locale === 'es' && <p className="muted">{copy.summary}</p>}
        </header>
        <figure>
          <Photograph src={post.image} alt={copy.alt} width="1350" height="1800" />
        </figure>
        {locale === 'es' && !localized && <p className="small muted">{t('postEnglishOnly')}</p>}
        <div className="public-body" lang={localized ? 'es' : 'en'}>
          {(localized ? (copy.body ?? post.body) : post.body).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <PublicLink href={routes.paths.journal}>{t('allPosts')}</PublicLink>
      </article>
      {recommendations.length > 0 && (
        <section className="journal-related wrap" aria-label={t('relatedJournal')}>
          <h2 className="h-section">{t('relatedJournal')}</h2>
          <ul className="public-grid public-journal-grid">
            {recommendations.map((item) => (
              <JournalTile key={item.slug} post={item} />
            ))}
          </ul>
        </section>
      )}
    </PublicPage>
  );
}
