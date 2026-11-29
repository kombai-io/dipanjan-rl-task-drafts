import { Photograph } from '@st/ui';
import { useEditorial } from './editorial-query.ts';
import { EventMonth } from './EventMonth.tsx';
import { useEventCopy } from './event-copy.ts';
import { Fragment } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import type { ShopEvent } from '@st/shared/contracts/catalog';
import { Icon } from '@st/ui';
import { ymd } from '@st/shared/pickup';
import { shopOn, stores, now } from '../../shop/index.ts';
import { routes } from '../../routes.ts';
import { byTheGlass } from '../home/data.ts';
import { eventSlug, usePublicEvents } from './calendar.ts';
import { NewsletterEmailAction } from '../notifications/EmailActions.tsx';
import { EventRsvp } from '../events/EventRsvp.tsx';
import { translateSchedule } from './schedule.ts';
import {
  MissingPublicPage,
  PublicLink,
  PublicPage,
  editorialDate,
  usePublicLocale,
} from './page.tsx';
import { Retry, Skeleton } from '../feedback.tsx';
import {
  EditorialEmpty,
  EditorialFilter,
  EditorialPager,
  eventKind,
  eventKinds,
  pageOf,
  useEditorialFilters,
} from './EditorialFilters.tsx';
import './public.css';

function EventPlace({ event }: { event: ShopEvent }) {
  const { t } = usePublicLocale();
  return <>{stores.find((shop) => shop.id === event.shopId)?.name ?? t('allShops')}</>;
}

function HoursText({ children }: { children: string }) {
  const { t, locale } = usePublicLocale();
  if (locale === 'en') return <>{children}</>;
  return <>{translateSchedule(children, (key) => t('hoursWords.' + key))}</>;
}

function EventDay({ event }: { event: ShopEvent }) {
  const { locale } = usePublicLocale();
  return (
    <>
      <time dateTime={event.date}>{editorialDate(event.date, locale)}</time>
      {(event.time || (locale === 'es' && event.spanish?.time)) && (
        <>
          {' · '}
          {locale === 'es' && event.spanish?.time ? (
            event.spanish.time
          ) : (
            <HoursText>{event.time}</HoursText>
          )}
        </>
      )}
    </>
  );
}

type EventRecap = { photo: string; en: string; es: string };
function ArchiveNote({ recap }: { recap: EventRecap }) {
  const { locale } = usePublicLocale();
  return (
    <figure className="event-recap">
      <Photograph src={recap.photo} alt="" width="480" height="320" loading="lazy" />
      <figcaption>{recap[locale]}</figcaption>
    </figure>
  );
}

function EventRow({ event, recap }: { event: ShopEvent; recap?: EventRecap }) {
  const copy = useEventCopy(event);
  return (
    <li>
      <a
        href={routes.url('event', { slug: copy.slug })}
        className={recap ? 'has-recap' : undefined}
      >
        <p className="micro">
          <EventDay event={event} />
        </p>
        <h2 className="h-section">{copy.title}</h2>
        <p className="small muted">
          <EventPlace event={event} />
        </p>
        {recap && <ArchiveNote recap={recap} />}
        <Icon name="arrowRight" size={16} />
      </a>
    </li>
  );
}

export function Events() {
  const { t, locale } = usePublicLocale();
  const calendar = usePublicEvents();
  const filters = useEditorialFilters(['month', 'kind']);
  const month = filters.params.get('month') ?? '';
  const kind = filters.params.get('kind') ?? '';
  const grid = filters.params.get('view') === 'calendar';
  const selectedMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : ymd(now()).slice(0, 7);
  const all = calendar.data ?? [];
  const today = ymd(now());
  const requestedPeriod = filters.params.get('period');
  const period =
    requestedPeriod === 'past' || requestedPeriod === 'upcoming'
      ? requestedPeriod
      : all.length && all.every((event) => event.date < today)
        ? 'past'
        : 'upcoming';
  const past = period === 'past';
  const archive = useEditorial<Record<string, EventRecap>>(
    'event-recaps',
    calendar.isSuccess && !grid && past,
  );
  const months = [...new Set(all.map((event) => event.date.slice(0, 7)))];
  const periodEvents = all.filter((event) => (past ? event.date < today : event.date >= today));
  if (past) periodEvents.reverse();
  const matched = periodEvents.filter(
    (event) => (!month || event.date.startsWith(month)) && (!kind || eventKind(event) === kind),
  );
  const pages = pageOf(matched, filters.params.get('page'));
  return (
    <PublicPage title={t('events')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('events')}</h1>
        <p className="muted">{t('eventsIntro')}</p>
        <div className="programme-toolbar">
          <div className="programme-switch" role="group" aria-label={t('programmeView')}>
            <button
              className="btn-outline"
              type="button"
              aria-pressed={!grid}
              onClick={() => filters.update('view', '')}
            >
              {t('programmeList')}
            </button>
            <button
              className="btn-outline"
              type="button"
              aria-pressed={grid}
              onClick={() => filters.update('view', 'calendar')}
            >
              {t('programmeCalendar')}
            </button>
          </div>
          {!grid && (
            <div className="programme-switch" role="group" aria-label={t('eventPeriod')}>
              {(['upcoming', 'past'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className="btn-outline"
                  aria-pressed={period === value}
                  onClick={() => filters.update('period', value)}
                >
                  {t(value === 'past' ? 'pastProgramme' : 'upcomingProgramme')}
                </button>
              ))}
            </div>
          )}
          <div className="editorial-filters">
            <EditorialFilter
              label={t('eventMonth')}
              value={month}
              update={(value) => filters.update('month', value)}
            >
              <option value="">{t('allMonths')}</option>
              {(month && !months.includes(month) && grid
                ? [...months, selectedMonth].sort()
                : months
              ).map((value) => (
                <option value={value} key={value}>
                  {editorialDate(value + '-01', locale, { month: 'long', year: 'numeric' })}
                </option>
              ))}
            </EditorialFilter>
            <EditorialFilter
              label={t('eventKind')}
              value={kind}
              update={(value) => filters.update('kind', value)}
            >
              <option value="">{t('allKinds')}</option>
              {eventKinds.map((value) => (
                <option value={value} key={value}>
                  {t('eventKinds.' + value)}
                </option>
              ))}
            </EditorialFilter>
          </div>
        </div>
        {calendar.isPending && <Skeleton count={6} />}
        {calendar.isError && (
          <Retry message={t('calendarUnavailable')} run={() => void calendar.refetch()} />
        )}
      </section>
      {calendar.isSuccess && grid && (
        <EventMonth
          month={selectedMonth}
          events={all.filter((event) => !kind || eventKind(event) === kind)}
          changeMonth={(value) => filters.update('month', value)}
        />
      )}
      {calendar.isSuccess && !grid && !matched.length && (
        <EditorialEmpty
          kind={all.length ? 'eventsNoMatches' : 'eventsEmpty'}
          reset={month || kind ? filters.clear : undefined}
          alternate={<PublicLink href={routes.paths.home}>{t('home')}</PublicLink>}
        />
      )}
      {!grid && past && matched.length > 0 && archive.isPending && <Skeleton />}
      {!grid && past && archive.isError && (
        <Retry message={t('recapUnavailable')} run={() => void archive.refetch()} />
      )}
      {!grid && pages.result.length > 0 && (
        <>
          <ul className="public-event-list wrap">
            {pages.result.map((event) => (
              <EventRow
                key={event.date + event.title}
                event={event}
                recap={past ? archive.data?.[eventSlug(event)] : undefined}
              />
            ))}
          </ul>
          <EditorialPager data={pages} href={filters.pageHref} />
        </>
      )}
    </PublicPage>
  );
}

function EventArticle({ event }: { event: ShopEvent }) {
  const { t } = usePublicLocale();
  const { title, note, slug } = useEventCopy(event);
  const past = event.date < ymd(now());
  const archive = useEditorial<Record<string, EventRecap>>('event-recaps', past);
  const recap = archive.data?.[slug];
  const shop = stores.find((store) => store.id === event.shopId);
  return (
    <PublicPage title={title} parent={{ label: t('events'), href: routes.paths.events }}>
      <article className="public-post public-article wrap">
        <header>
          <p className="micro">
            <EventDay event={event} />
          </p>
          <h1 className="h-page">{title}</h1>
          <p>
            <EventPlace event={event} />
            {shop && <> · {shop.street}</>}
          </p>
        </header>
        <div className="public-body">
          <p>{note}</p>
          {past && archive.isPending && <Skeleton />}
          {past && archive.isError && (
            <Retry message={t('recapUnavailable')} run={() => void archive.refetch()} />
          )}
          {past && recap && <ArchiveNote recap={recap} />}
        </div>
        {shop && (
          <PublicLink href={routes.url('shopDetail', { id: shop.id })}>
            {t('visitShop', { name: shop.name })}
          </PublicLink>
        )}
        {shop && !past && <EventRsvp key={slug} slug={slug} date={event.date} />}
        <PublicLink href={routes.paths.events}>{t('allEvents')}</PublicLink>
      </article>
    </PublicPage>
  );
}

export function EventDetail() {
  const { t } = usePublicLocale();
  const { slug } = useParams();
  const calendar = usePublicEvents();
  const event = calendar.data?.find((row) => eventSlug(row) === slug);
  if (event) return <EventArticle event={event} />;
  if (calendar.data) return <MissingPublicPage />;
  return (
    <PublicPage title={t('events')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('events')}</h1>
        {calendar.isPending ? (
          <Skeleton kind="product" count={2} />
        ) : (
          <Retry message={t('calendarUnavailable')} run={() => void calendar.refetch()} />
        )}
      </section>
    </PublicPage>
  );
}

function Hours({ rows }: { rows: string[][] }) {
  return (
    <dl className="public-hours mono">
      {rows.map(([day, hours]) => (
        <div key={day}>
          <dt>
            <HoursText>{day}</HoursText>
          </dt>
          <dd>
            <HoursText>{hours}</HoursText>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Shops() {
  const { t, locale } = usePublicLocale();
  return (
    <PublicPage title={t('shops')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('shops')}</h1>
        <p className="muted">{t('shopsIntro')}</p>
      </section>
      <ul className="public-grid wrap">
        {stores.map((store) => (
          <li key={store.id}>
            <a className="public-card" href={routes.url('shopDetail', { id: store.id })}>
              <Photograph
                src={'/images/shops/' + store.id + '.jpg'}
                alt={t('shopPhoto', { name: store.name })}
                width="1600"
                height="1200"
                loading="lazy"
              />
              <h2 className="h-section">{store.name}</h2>
              <p className="mono">
                {store.street} · {store.city}
              </p>
              <p className="small muted">
                {locale === 'es' ? t('shopItems.' + store.id + '.about') : store.about}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}

function ShopEvents({ id }: { id: string }) {
  const { t } = usePublicLocale();
  const calendar = usePublicEvents();
  const events = calendar.data?.filter(
    (event) => (event.shopId === id || event.shopId === null) && event.date >= ymd(now()),
  );
  if (!events?.length) return null;
  return (
    <section>
      <h2 className="micro">{t('comingUp')}</h2>
      {events.map((event) => (
        <ShopEventLink key={event.date + event.title} event={event} />
      ))}
    </section>
  );
}

function ShopEventLink({ event }: { event: ShopEvent }) {
  const copy = useEventCopy(event);
  return (
    <div>
      <p className="mono">
        <EventDay event={event} />
      </p>
      <p className="small">
        <a className="link-under" href={routes.url('event', { slug: copy.slug })}>
          {copy.title}
        </a>
      </p>
    </div>
  );
}

export function ShopDetail() {
  const { t, locale } = usePublicLocale();
  const { id } = useParams();
  const original = stores.find((shop) => shop.id === id);
  if (!original) return <MissingPublicPage />;
  const at = now();
  const current = shopOn(original.id, at);
  const spanish = locale === 'es';
  const local = (key: string, value: string | null) =>
    spanish ? t('shopItems.' + original.id + '.' + key, { defaultValue: value ?? '' }) : value;
  const date = (day: string) =>
    editorialDate(day, locale, { weekday: 'long', month: 'long', day: 'numeric' });
  const methods = current.payment.map((method) =>
    method === 'Apple Pay' ? method : t('payment.' + method),
  );
  const payment = spanish
    ? new Intl.ListFormat('es', { type: 'disjunction' }).format(methods)
    : methods.join(', ').replace(/, ([^,]*)$/, ' or $1');
  const upcoming = original.scheduled.filter((change) => change.from > ymd(at));
  return (
    <PublicPage title={current.name} parent={{ label: t('shops'), href: routes.paths.shops }}>
      <section className="public-heading wrap">
        <h1 className="h-page">{current.name}</h1>
        <p className="mono">
          {current.shortAddress.toUpperCase()} · {t('brooklyn').toUpperCase()}
        </p>
        <p className="muted">{local('about', current.about)}</p>
      </section>
      <figure className="public-wide-photo wrap">
        <Photograph
          src={'/images/shops/' + current.id + '.jpg'}
          alt={t('shopPhoto', { name: current.name })}
          width="1600"
          height="1200"
        />
      </figure>
      <div className="public-visit-grid wrap">
        <section>
          <h2 className="micro">{t('gettingHere')}</h2>
          <p className="mono">
            {current.street}
            <br />
            {current.city}
          </p>
          <p className="small">{local('transit', current.gettingThere)}</p>
          <p className="small">{local('access', current.access)}</p>
          {current.mapUrl && (
            <a className="link-arrow small" href={current.mapUrl} target="_blank" rel="noopener">
              {t('directions')} <Icon name="arrowRight" size={14} />
            </a>
          )}
        </section>
        <section>
          <h2 className="micro">{t('openingHours')}</h2>
          <Hours rows={current.hours} />
          {Boolean(current.closures.length) && (
            <dl className="public-hours mono">
              {current.closures.map((closure) => (
                <div key={closure.date}>
                  <dt>{date(closure.date)}</dt>
                  <dd>
                    {t('closedNote', {
                      note: t('closureNotes.' + closure.note, { defaultValue: closure.note }),
                    })}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {Boolean(current.holidayHours.length) && (
            <>
              <h3 className="micro">{t('holidayHours')}</h3>
              <Hours rows={current.holidayHours.map((day) => [date(day.date), day.hours])} />
            </>
          )}
          {current.lateOpening && (
            <p className="small">
              {t('lateOpening', { hours: local('late', current.lateOpening) })}
            </p>
          )}
          {upcoming.map((change) => (
            <Fragment key={change.from}>
              <h3 className="micro">{t('hoursFrom', { date: date(change.from) })}</h3>
              {change.changes.hours && <Hours rows={change.changes.hours} />}
              <p className="small">{local('scheduled', change.note)}</p>
            </Fragment>
          ))}
        </section>
        <section>
          <h2 className="micro">{t('inside')}</h2>
          <p className="small">
            {current.fittingRooms
              ? t('fittingRooms', { count: current.fittingRooms })
              : t('noFittingRoom')}
          </p>
          <p className="small">{t('payBy', { payment })}</p>
          {current.wineBar && current.barHours && (
            <>
              <h3 className="micro">{t('wineBar')}</h3>
              <Hours rows={current.barHours} />
              <p className="small">{t('barShopNote')}</p>
              <PublicLink href={routes.paths.wineBar}>{t('barMenu')}</PublicLink>
            </>
          )}
        </section>
        <section>
          <h2 className="micro">{t('reserveAndCollect')}</h2>
          <div className="public-pickup-note">
            <p className="small">{local('ready', current.pickupReady)}</p>
            <p className="small">
              {spanish ? t('readyNotice') : current.pickupNotice} {t('holdAndPay')}
            </p>
            <p className="small">{t('transferNote')}</p>
            <p className="small">{t('shopReturns', { count: current.returnsWindowDays })}</p>
          </div>
        </section>
        <ShopEvents id={current.id} />
        <section>
          <h2 className="micro">{t('contact')}</h2>
          <p className="mono">
            {current.phone && (
              <>
                <a className="link-under" href={'tel:' + current.phone.replace(/[^+\d]/g, '')}>
                  {current.phone}
                </a>
                <br />
              </>
            )}
            {current.contact.email && (
              <>
                <a className="link-under" href={'mailto:' + current.contact.email}>
                  {current.contact.email}
                </a>
                <br />
              </>
            )}
            {current.contact.instagram}
          </p>
        </section>
      </div>
      <nav className="public-shop-others wrap" aria-label={t('otherShops')}>
        <span className="micro">{t('otherShops')}</span>
        {stores
          .filter((shop) => shop.id !== current.id)
          .map((shop) => (
            <PublicLink key={shop.id} href={routes.url('shopDetail', { id: shop.id })}>
              {shop.name}
            </PublicLink>
          ))}
      </nav>
    </PublicPage>
  );
}

export function WineBar() {
  const { t, locale } = usePublicLocale();
  const shop = shopOn('red-hook');
  const bar = shop.bar as { happyHour: string } | null;
  const programme = usePublicEvents();
  const upcoming = programme.data
    ?.filter(
      (event) =>
        event.shopId === shop.id && eventKind(event) === 'wine' && event.date >= ymd(now()),
    )
    .slice(0, 4);

  const money = new Intl.NumberFormat(locale === 'es' ? 'es-US' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  return (
    <PublicPage title={t('wineBar')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('wineBar')}</h1>
        <p className="mono">
          {shop.street} · {shop.name}
        </p>
        <p className="muted">{t('wineIntro')}</p>
      </section>
      <figure className="public-wide-photo wrap">
        <Photograph
          src="/images/editorial/visit-bar.jpg"
          alt={t('barPhoto')}
          width="1600"
          height="1200"
        />
      </figure>
      <div className="public-bar-grid wrap">
        <section className="public-info-block">
          <h2 className="h-section">{t('byTheGlass')}</h2>
          <ul className="public-wines">
            {byTheGlass.map(([wine, region, price], index) => (
              <li key={wine}>
                <span>{locale === 'es' ? t('wines.' + index) : wine}</span>
                <span className="mono small muted">{region}</span>
                <span className="mono">{money.format(Number(price))}</span>
              </li>
            ))}
          </ul>
          <p className="small muted">{t('barSnacks')}</p>
        </section>
        <section className="public-info-block">
          <h2 className="h-section">{t('openingHours')}</h2>
          <Hours rows={shop.barHours ?? []} />
          {bar && (
            <>
              <h3 className="micro">{t('happyHour')}</h3>
              <p className="mono">
                <HoursText>{bar.happyHour}</HoursText>
              </p>
            </>
          )}
          <PublicLink href={routes.url('shopDetail', { id: shop.id })}>
            {t('visitShop', { name: shop.name })}
          </PublicLink>
          <PublicLink href={routes.paths.events}>{t('allEvents')}</PublicLink>
        </section>
      </div>
      <section className="public-bar-events wrap" aria-labelledby="bar-program-heading">
        <h2 className="h-section" id="bar-program-heading">
          {t('barProgramme')}
        </h2>
        {programme.isPending && <Skeleton />}
        {programme.isError && (
          <Retry message={t('calendarUnavailable')} run={() => void programme.refetch()} />
        )}
        {upcoming?.length ? (
          <ul className="public-event-list">
            {upcoming.map((event) => (
              <EventRow key={event.date + event.title} event={event} />
            ))}
          </ul>
        ) : (
          programme.isSuccess && (
            <p>
              {t('barProgrammeEmpty')}{' '}
              <PublicLink href={routes.paths.events}>{t('allEvents')}</PublicLink>
            </p>
          )
        )}
      </section>
    </PublicPage>
  );
}

const information = {
  about: {
    paragraphs: ['aboutIntro', 'aboutLabels', 'aboutVisit'],
    link: 'shops',
    href: routes.paths.shops,
  },
  privacy: {
    paragraphs: ['privacyReservations', 'privacyAccount', 'privacyContact'],
    link: 'help',
    href: routes.paths.help,
  },
  terms: {
    paragraphs: ['termsPickup', 'termsPayment', 'termsReturns'],
    link: 'help',
    href: routes.paths.help,
  },
  newsletter: { paragraphs: ['newsletterNote'], link: 'goHome', href: routes.paths.home },
};

function InformationPage({ name }: { name: keyof typeof information }) {
  const { t } = usePublicLocale();
  const page = information[name];
  return (
    <PublicPage title={t(name)}>
      <article className="public-static wrap">
        <header className="public-heading">
          <h1 className="h-page">{t(name)}</h1>
        </header>
        {name !== 'newsletter' && (
          <nav aria-label={t('onThisPage')} className="public-static-nav">
            <ul>
              {page.paragraphs.map((paragraph) => (
                <li key={paragraph}>
                  <a className="link-under" href={'#' + paragraph}>
                    {t('sections.' + paragraph)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="public-body">
          {page.paragraphs.map((paragraph) =>
            name === 'newsletter' ? (
              <p key={paragraph}>{t(paragraph)}</p>
            ) : (
              <section className="public-static-section" id={paragraph} key={paragraph}>
                <h2 className="h-section">{t('sections.' + paragraph)}</h2>
                <p>{t(paragraph)}</p>
              </section>
            ),
          )}
        </div>
        <div className="public-recovery-links">
          {name === 'privacy' && (
            <PublicLink href={routes.paths.notifications}>{t('managePrivacy')}</PublicLink>
          )}
          {name === 'newsletter' && (
            <PublicLink href={routes.paths.letterArchive}>{t('letterArchive')}</PublicLink>
          )}
          <PublicLink href={page.href}>{t(page.link)}</PublicLink>
        </div>
      </article>
    </PublicPage>
  );
}

export function About() {
  return <InformationPage name="about" />;
}
export function Privacy() {
  return <InformationPage name="privacy" />;
}
export function Terms() {
  return <InformationPage name="terms" />;
}
export function NewsletterConfirm() {
  const { hash } = useLocation();
  return hash ? <NewsletterEmailAction confirm /> : <InformationPage name="newsletter" />;
}
