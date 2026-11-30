import { Photograph } from '@st/ui';
import { PageMeta } from '../../layout/PageMeta.tsx';
import { useEffect, useRef, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@st/ui';
import { storeText } from '@st/shared/naming';
import { useCatalog } from '../catalog/query.ts';
import { now, stores, shopOn, useStock, useStoreId } from '../../shop/index.ts';
import { localProducts, newestFirst } from '../catalog/listing.ts';
import { Card } from '../catalog/Card.tsx';
import { slugify } from '../catalog/listing.ts';
import { brands, categories, byTheGlass } from './data.ts';
import { eventSlug, usePublicEvents } from '../public/calendar.ts';
import { translateSchedule } from '../public/schedule.ts';
import { routes } from '../../routes.ts';
import { Retry, Skeleton } from '../feedback.tsx';
import { NewsletterForm } from './NewsletterForm.tsx';
import './home.css';

export function Home() {
  const { t, i18n } = useTranslation(['home', 'public']);
  const spanish = i18n.resolvedLanguage === 'es';
  const schedule = (text: string) =>
    spanish ? translateSchedule(text, (key) => t('public:hoursWords.' + key)) : text;
  const storeId = useStoreId();
  const availability = useStock();
  const catalog = useCatalog();
  const stock = availability.data ?? {};
  const products = catalog.data ?? [];
  const local = localProducts(products, stock, storeId);
  const newIn = [...local].sort(newestFirst).slice(0, 10);
  const calendar = usePublicEvents();
  const events = (calendar.data ?? [])
    .filter((event) => event.date.startsWith('2026-11'))
    .map((event) => ({
      ...event,
      short: event.date.slice(5).replace('-', '.'),
      titleText: spanish
        ? (event.spanish?.title ??
          t('public:eventItems.' + eventSlug(event) + '.title', { defaultValue: event.title }))
        : event.title,
      where: stores.find((shop) => shop.id === event.shopId)?.name ?? t('allShops'),
    }));
  const redHook = shopOn('red-hook', now());
  const redHookText = storeText(redHook);
  const store = {
    street: redHook.street,
    shopHours: redHook.hours,
    barHours: redHook.barHours ?? [],
    instagram: '@sorenandthorne',
  };
  const rail = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.75, behavior: 'smooth' });
  };
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <PageMeta />

      <section className="hero" aria-label={t('heroLabel')}>
        <a className="hero-tile" href="/shop">
          <Photograph
            src="/images/editorial/hero-coat.jpg"
            alt={t('heroCoat')}
            width="1440"
            height="1800"
            fetchPriority="high"
          />
          <div className="hero-over hero-over-top">
            <span>{t('brand')}</span>
            <span>{t('season')}</span>
          </div>
          <div className="hero-cap">
            <span className="hero-link">{t('shopNew')}</span>
            <span className="hero-plus" aria-hidden="true">
              <Icon name="plus" size={16} />
            </span>
          </div>
        </a>
        <a className="hero-tile" href="#visit">
          <Photograph
            src="/images/editorial/hero-interior.jpg"
            alt={t('interior')}
            width="1440"
            height="1800"
            fetchPriority="high"
          />
          <div className="hero-over hero-over-top">
            <span>{t('womenswear')}</span>
            <span>{store.street.replace('Street', 'St.')}</span>
          </div>
          <div className="hero-cap">
            <span className="hero-link">{t('visitRedHook')}</span>
            <span className="hero-plus" aria-hidden="true">
              <Icon name="plus" size={16} />
            </span>
          </div>
        </a>
      </section>

      <section className="sec-rail" aria-labelledby="newin-h">
        <div className="rail-head">
          <div className="left">
            <h2 className="h-section" id="newin-h">
              {t('season')}
            </h2>
            <a className="small link-under" href="/shop">
              {t('viewAll')} <span>{local.length}</span>
            </a>
          </div>
          <div className="rail-arrows">
            <button onClick={() => scroll(-1)} aria-label={t('prev')}>
              <Icon name="arrowLeft" size={20} />
            </button>
            <button onClick={() => scroll(1)} aria-label={t('next')}>
              <Icon name="arrowRight" size={20} />
            </button>
          </div>
        </div>
        {catalog.isError && (
          <div className="wrap">
            <Retry message={t('catalogUnavailable')} run={() => void catalog.refetch()} />
          </div>
        )}
        {availability.isError && (
          <div className="wrap">
            <Retry message={t('stockUnavailable')} run={() => void availability.refetch()} />
          </div>
        )}
        {(catalog.isPending || availability.isPending) && (
          <div className="wrap">
            <Skeleton kind="grid" count={4} />
          </div>
        )}
        {catalog.isSuccess && availability.isSuccess && !newIn.length && (
          <div className="wrap">
            <p>{t('noPieces')}</p>
            <a className="link-under" href="/shop">
              {t('viewAll')}
            </a>
          </div>
        )}
        <div className="rail" ref={rail}>
          {newIn.map(({ product, levels }) => (
            <Card key={product.slug} product={product} quantities={levels} />
          ))}
        </div>
      </section>

      <section className="brands wrap" id="brands" aria-labelledby="brands-h">
        <div className="brands-mid reveal">
          <h2 className="micro" id="brands-h">
            {t('brands')}
          </h2>
          <p>{t('brandIntro')}</p>
          <p className="micro muted">{t('labels')}</p>
        </div>
        <ul className="brands-list">
          {brands.map((b) => (
            <li key={b.name}>
              {b.online ? (
                <a href={`/brands/${slugify(b.name)}`}>{b.name}</a>
              ) : (
                <span className="b-off">
                  {b.name}
                  <sup className="micro">{t('inShop')}</sup>
                </span>
              )}
              <span className="b-city micro">{b.city}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="cats" aria-label={t('byCategory')}>
        {categories.map((c) => (
          <a className="cat" key={c.href} href={c.href}>
            <div className="cat-media">
              <Photograph
                src={c.img}
                alt=""
                loading="lazy"
                width="900"
                height="1200"
                style={{ objectPosition: c.pos, '--z': c.zoom } as CSSProperties}
              />
            </div>
            <span className="cat-label link-arrow">
              {t(c.label)} <Icon name="arrowRight" size={16} />
            </span>
          </a>
        ))}
      </section>

      <section className="month wrap" aria-labelledby="month-h">
        <h2 className="display" id="month-h">
          {t('thisMonth')}
        </h2>
        <div className="posters">
          <article className="poster poster-cal reveal" aria-label={t('programLabel')}>
            <div className="pc-block" aria-hidden="true"></div>
            <header className="pc-top micro">
              <span>{t('program')}</span>
              <span>{t('aw')}</span>
            </header>
            <h3 className="pc-title">{t('november')}</h3>
            {calendar.isPending && <Skeleton count={3} />}
            {calendar.isError && (
              <Retry message={t('calendarUnavailable')} run={() => void calendar.refetch()} />
            )}
            {calendar.isSuccess && !events.length && (
              <p>
                {t('noEvents')}{' '}
                <a className="link-under" href={routes.paths.events}>
                  {t('public:allEvents')}
                </a>
              </p>
            )}
            <ol className="pc-list">
              {events.map((e) => (
                <li
                  key={e.date + e.title}
                  className={e.title.startsWith('Closed') ? 'is-off' : undefined}
                >
                  <span>{e.short}</span>
                  <span>
                    {e.titleText}
                    <small className="pc-where">{e.where}</small>
                  </span>
                  <span>{(spanish && e.spanish?.time) || schedule(e.time)}</span>
                </li>
              ))}
            </ol>
            <footer className="pc-foot">
              <span className="pc-logo">{t('smallLogo')}</span>
              <span>{t('brooklyn')}</span>
            </footer>
          </article>

          <article className="poster poster-trunk reveal" aria-label={t('trunkShow')}>
            <div className="pt-img">
              <Photograph
                src="/images/products/brushed-alpaca-crewneck.jpg"
                alt={t('oat')}
                loading="lazy"
                width="900"
                height="1200"
              />
            </div>
            <div className="pt-side">
              <span className="micro">{t('show')}</span>
              <h3>{t('fjeld')}</h3>
              <p className="pt-date">{t('date')}</p>
              <p className="mono">{t('sat')}</p>
              <p className="mono pt-copy">{t('mulled')}</p>
            </div>
            <footer className="pc-foot">
              <span className="pc-logo">{t('smallLogo')}</span>
              <span>{t('brooklyn')}</span>
            </footer>
          </article>
        </div>
      </section>

      <section className="visit wrap" id="visit" aria-labelledby="visit-h">
        <div className="visit-head">
          <h2 className="display" id="visit-h">
            {t('visit')}
          </h2>
          <p className="mono">{t('glass')}</p>
          <p className="visit-shops mono">
            {stores.map((s) => (
              <a key={s.id} className="link-under" href={`/shops/${s.id}`}>
                {s.name.toUpperCase()}
              </a>
            ))}
          </p>
        </div>
        <div className="visit-grid">
          <figure>
            <div className="visit-img">
              <Photograph
                src="/images/editorial/visit-shop.jpg"
                alt={t('shopImg')}
                loading="lazy"
                width="1600"
                height="1200"
              />
            </div>
            <figcaption>
              <div>
                <p className="mono">{t('theShop')}</p>
                <p className="mono">{redHookText.where.toUpperCase()}</p>
                <dl className="mono">
                  {store.shopHours.map(([d, h]) => (
                    <div key={d}>
                      <dt>{schedule(d)}</dt>
                      <dd>{schedule(h)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <span className="sq sq-wine" aria-hidden="true"></span>
            </figcaption>
          </figure>
          <figure>
            <div className="visit-img">
              <Photograph
                src="/images/editorial/visit-bar.jpg"
                alt={t('wineImg')}
                loading="lazy"
                width="1600"
                height="1200"
              />
            </div>
            <figcaption>
              <div>
                <p className="mono">{t('theBar')}</p>
                <p className="mono">{t('walkIn')}</p>
                <dl className="mono">
                  {store.barHours.map(([d, h]) => (
                    <div key={d}>
                      <dt>{schedule(d)}</dt>
                      <dd>{schedule(h)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <span className="sq sq-oat" aria-hidden="true"></span>
            </figcaption>
          </figure>
        </div>
        <ul className="pickup-facts">
          <li>
            <Icon name="clock" size={22} />
            <div>
              <h3>{t('ready')}</h3>
              <p>{t('cutoff')}</p>
            </div>
          </li>
          <li>
            <Icon name="hanger" size={22} />
            <div>
              <h3>{t('held')}</h3>
              <p>{t('fitting')}</p>
            </div>
          </li>
          <li>
            <Icon name="store" size={22} />
            <div>
              <h3>{t('pay')}</h3>
              <p>{t('leave')}</p>
            </div>
          </li>
        </ul>
      </section>

      <section className="manifesto wrap" id="bar" aria-labelledby="bar-h">
        <div className="mf-left">
          <h2 className="display" id="bar-h">
            {t('front')}
            <br />
            {t('back')}
          </h2>
          <p className="mono mf-copy">{t('manifesto')}</p>
        </div>
        <div className="mf-list reveal">
          <div className="mf-list-head">
            <Icon name="glass" size={18} />
            <h3 className="micro">{t('byGlass')}</h3>
          </div>
          <ul>
            {byTheGlass.map(([w, r, p], index) => (
              <li key={w}>
                <span className="w">{spanish ? t('public:wines.' + index) : w}</span>
                <span className="r mono">{r}</span>
                <span className="p">{p}</span>
              </li>
            ))}
          </ul>
          <p className="micro muted">{t('snacks')}</p>
        </div>
      </section>

      <section className="evts wrap" id="events" aria-labelledby="evts-h">
        <div className="evts-intro">
          <h2 className="micro" id="evts-h">
            {t('events')}
          </h2>
          <p className="mono">{t('eventIntro', { instagram: store.instagram })}</p>
          <a className="btn-wine" href="#month-h">
            {t('monthProgram')}
          </a>
          <a className="link-under small" href={routes.paths.events}>
            {t('public:allEvents')}
          </a>
        </div>
        <div className="evts-cards">
          <a className="evt" href="#month-h">
            <div className="evt-media">
              <Photograph
                src="/images/editorial/event-tasting.jpg"
                alt={t('wineAlt')}
                loading="lazy"
                width="1440"
                height="1800"
              />
            </div>
            <p className="micro">{t('thu')}</p>
            <h3>{t('wineEvent')}</h3>
          </a>
          <a className="evt" href="#month-h">
            <div className="evt-media evt-record" aria-hidden="true">
              <div className="rec">
                <span></span>
              </div>
              <p className="rec-title">
                {t('records')}
                <br />
                {t('atBar')}
              </p>
              <p className="rec-foot micro">
                <span>{t('hanne')}</span>
                <span>{t('jazz')}</span>
              </p>
            </div>
            <p className="micro">{t('fri')}</p>
            <h3>{t('recordEvent')}</h3>
          </a>
          <a className="evt" href="#month-h">
            <div className="evt-media">
              <Photograph
                src="/images/editorial/editorial-window.jpg"
                alt={t('silkAlt')}
                loading="lazy"
                width="1350"
                height="1800"
              />
            </div>
            <p className="micro">{t('satStyling')}</p>
            <h3>{t('styling')}</h3>
          </a>
        </div>
      </section>

      <section className="news" aria-labelledby="news-h">
        <div className="news-l">
          <h2 className="news-h" id="news-h">
            {t('loop')}
          </h2>
          <p className="mono">{t('invites')}</p>
        </div>
        <NewsletterForm />
      </section>
    </>
  );
}
