import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { Icon } from '@st/ui';
import { storeText } from '@st/shared/naming';
import { now, shopOn, useStoreId } from '../shop/index.ts';
import { readCart } from '../shop/cart.ts';
import { useSession } from '../features/account/session.ts';
import { SearchBox } from './SearchBox.tsx';
import { CartDrawer } from './CartDrawer.tsx';
import { translateSchedule } from '../features/public/schedule.ts';
import { NewsletterForm } from '../features/home/NewsletterForm.tsx';
import { routes } from '../routes.ts';
import './layout.css';

const left = [
  ['newIn', '/shop'],
  ['knitwear', '/shop?cat=Knitwear'],
  ['outerwear', '/shop?cat=Outerwear'],
  ['trousers', '/shop?cat=Trousers'],
  ['accessories', '/shop?cat=Accessories'],
  ['brands', routes.paths.brands],
];
const right = [
  ['wineBar', routes.paths.wineBar],
  ['events', routes.paths.events],
  ['pickupInfo', '/help/pickup'],
];
const shopLinks = [
  ['newArrivals', '/shop'],
  ['knitwear', '/shop?cat=Knitwear'],
  ['outerwear', '/shop?cat=Outerwear'],
  ['accessoriesShoes', '/shop?cat=Accessories'],
  ['allBrands', routes.paths.brands],
  ['journal', routes.paths.journal],
  ['public:about', routes.paths.about],
];
const serviceLinks = [
  ['pickupHolds', '/help/pickup'],
  ['find', routes.paths.lookup],
  ['fittings', '/help/trying-on'],
  ['returns', '/help/returns'],
  ['alterations', '/help/alterations'],
  ['giftCards', routes.paths.giftCards],
];

function Wordmark() {
  return (
    <>
      S<span>Ø</span>REN <i>&amp;</i> THORNE
    </>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation(['shell', 'public']);
  const schedule = (text: string) =>
    i18n.resolvedLanguage === 'es'
      ? translateSchedule(text, (key) => t('public:hoursWords.' + key))
      : text;
  const [expanded, setExpanded] = useState(false);
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [cart, setCart] = useState(readCart);
  const storeId = useStoreId();
  const selected = shopOn(storeId, now());
  const customer = useSession().data?.profile;
  const home = shopOn('red-hook', now());
  const onHome = useLocation().pathname === routes.paths.home;
  useEffect(() => {
    const sync = () => setCart([...readCart()]);
    const show = () => setDrawer(true);
    window.addEventListener('storage', sync);
    window.addEventListener('st:cart', sync);
    window.addEventListener('st:open-cart', show);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('st:cart', sync);
      window.removeEventListener('st:open-cart', show);
    };
  }, []);
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const links = (items: string[][]) =>
    items.map(([label, href]) => (
      <li key={href}>
        <a href={href}>{t(label)}</a>
      </li>
    ));
  return (
    <>
      <a className="skip" href="#main">
        {t('skip')}
      </a>
      <div className="announce">
        <div className="announce-bar">
          <p>{t('announce')}</p>
          <button
            className="announce-toggle"
            aria-expanded={expanded}
            aria-controls="announce-more"
            aria-label={t('how')}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name="plus" size={18} />
          </button>
        </div>
        <div className="announce-more" id="announce-more" hidden={!expanded}>
          {['step1', 'step2', 'step3'].map((key, i) => (
            <div key={key}>
              <span className="micro">{'0' + (i + 1)}</span>
              <p>{t(key)}</p>
            </div>
          ))}
        </div>
      </div>
      <header className="hdr">
        <div className="hdr-top">
          <button
            className="hdr-burger"
            aria-label={t('menu')}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Icon name="menu" size={22} />
          </button>
          <a className="logo" href="/" aria-label={t('home')}>
            <Wordmark />
          </a>
          <SearchBox shop={storeId} />
          <div className="hdr-icons">
            <a href="/account" className="hdr-account link-under">
              {t('account')}
            </a>
            <a href="/#visit" className="hdr-icon" aria-label={t('visitShop')}>
              <Icon name="pin" size={22} />
            </a>
            <button
              className="hdr-icon hdr-bag"
              onClick={() => setDrawer(true)}
              aria-label={t('openCart')}
            >
              <Icon name="bag" size={22} />
              <span className="hdr-count" hidden={!count}>
                {count}
              </span>
            </button>
          </div>
        </div>
        <nav className={'hdr-nav' + (menu ? ' is-open' : '')} aria-label={t('primary')}>
          <ul>{links(left)}</ul>
          <ul className="hdr-nav-right">
            {links(right)}
            <li className="hdr-loc">
              <span className="micro">{storeText(selected).place}</span>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="ft">
        <a className="ft-logo" href="/" aria-label={t('home')}>
          <Wordmark />
        </a>
        <div className="ft-cols wrap">
          <div>
            <h4>{t('visit')}</h4>
            <p>
              {storeText(home).where}
              <br />
              {home.city}
            </p>
            <p>
              <a className="link-under" href={'tel:' + home.phone?.replace(/[^+\d]/g, '')}>
                {home.phone}
              </a>
            </p>
            <p>{t('siteEmail')}</p>
            <p>{t('siteInstagram')}</p>
            <p>
              <a className="link-under" href={routes.paths.shops}>
                {t('public:shops')}
              </a>
            </p>
          </div>
          <div>
            <h4>{t('shop')}</h4>
            <ul>{links(shopLinks)}</ul>
          </div>
          <div>
            <h4>{t('service')}</h4>
            <ul>{links(serviceLinks)}</ul>
          </div>
          <div>
            <h4>{t('hours')}</h4>
            <p>{storeText(home).place}</p>
            <dl className="ft-hours">
              {[
                [t('shop'), home.hours],
                [t('bar'), home.barHours ?? []],
              ].map(([heading, rows]) => (
                <Hours
                  key={String(heading)}
                  title={String(heading)}
                  rows={(rows as string[][]).map(([day, hours]) => [
                    schedule(day),
                    schedule(hours),
                  ])}
                />
              ))}
            </dl>
          </div>
        </div>
        {!onHome && (
          <section className="ft-newsletter wrap" aria-label={t('home:loop')}>
            <h4>{t('home:loop')}</h4>
            <NewsletterForm footer />
          </section>
        )}
        <div className="ft-base">
          <span>{t('copyright')}</span>
          <span className="ft-legal">
            <a href="/privacy">{t('privacy')}</a>
            <a href="/terms">{t('terms')}</a>
            <a href="/">{t('accessibility')}</a>
            <select
              aria-label={t('language')}
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value)}
            >
              <option value="en">{t('english')}</option>
              <option value="es">{t('spanish')}</option>
            </select>
          </span>
        </div>
      </footer>
      <CartDrawer open={drawer} close={() => setDrawer(false)} items={cart} customer={customer} />
    </>
  );
}
function Hours({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <>
      <dt className="micro muted">{title}</dt>
      {rows.map(([day, hours]) => (
        <dd key={day}>
          <span>{day}</span>
          {hours}
        </dd>
      ))}
    </>
  );
}
