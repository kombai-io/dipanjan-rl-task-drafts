import { PhotoContext } from '@st/ui';
import type { MediaMap } from '@st/shared/contracts/media';
import { useEditorial } from './features/public/editorial-query.ts';
import { LetterArchivePage, LetterEdition } from './features/public/Letters.tsx';
import { LookbookIndex, LookbookArticle } from './features/public/Lookbooks.tsx';
import { SizeGuideHub } from './features/public/SizeGuideHub.tsx';
import { BrandDirectory } from './features/public/BrandDirectory.tsx';
import { PageMeta } from './layout/PageMeta.tsx';
import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import '@st/ui/styles.css';
import './i18n/index.ts';
import './layout/dialog.css';
import { Shell } from './layout/Shell.tsx';
import { routes } from './routes.ts';
import { Help, HelpArticle, Journal, JournalPost } from './features/public/Editorial.tsx';
import {
  Events,
  EventDetail,
  Shops,
  ShopDetail,
  WineBar,
  About,
  Privacy,
  Terms,
  NewsletterConfirm,
} from './features/public/Visit.tsx';
import {
  NewsletterEmailAction,
  ConfirmAccountDeletion,
} from './features/notifications/EmailActions.tsx';
import { Booking } from './features/events/Booking.tsx';
import { addToCart } from './shop/cart.ts';

const Home = lazy(() =>
  import('./features/home/Home.tsx').then((module) => ({ default: module.Home })),
);
const GiftCards = lazy(() =>
  import('./features/gift-cards/GiftCards.tsx').then((module) => ({ default: module.GiftCards })),
);
const Listing = lazy(() =>
  import('./features/catalog/Listing.tsx').then((module) => ({ default: module.Listing })),
);
const ProductPage = lazy(() =>
  import('./features/product/ProductPage.tsx').then((module) => ({ default: module.ProductPage })),
);
const Account = lazy(() =>
  import('./features/account/Account.tsx').then((module) => ({ default: module.Account })),
);
const Lookup = lazy(() =>
  import('./features/reservations/Lookup.tsx').then((module) => ({ default: module.Lookup })),
);

Object.assign(window, { stAddToCart: addToCart });
function Missing() {
  const { t } = useTranslation(['shell', 'public']);
  return (
    <section className="wrap public-recovery">
      <PageMeta title={t('notFound')} />
      <h1 className="h-page">{t('notFound')}</h1>
      <p>{t('public:missingIntro')}</p>
      <div className="public-recovery-links">
        <a className="link-under" href="/">
          {t('goHome')}
        </a>
        <a className="link-under" href={routes.paths.help}>
          {t('public:help')}
        </a>
      </div>
    </section>
  );
}

function RouteError() {
  const { t } = useTranslation(['public', 'shell']);
  return (
    <main className="wrap public-recovery">
      <PageMeta title={t('errorTitle')} />
      <h1 className="h-page">{t('errorTitle')}</h1>
      <p>{t('errorIntro')}</p>
      <div className="public-recovery-links">
        <button type="button" className="btn-outline" onClick={() => window.location.reload()}>
          {t('shell:retryState')}
        </button>
        <a className="link-under" href="/">
          {t('goHome')}
        </a>
      </div>
    </main>
  );
}
const router = createBrowserRouter(
  [
    {
      path: routes.paths.home,
      element: (
        <Shell>
          <Suspense>
            <Home />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.giftCards,
      element: (
        <Shell>
          <Suspense>
            <GiftCards />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.shop,
      element: (
        <Shell>
          <Suspense>
            <Listing mode="shop" />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.newIn,
      element: (
        <Shell>
          <Suspense>
            <Listing mode="new" />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.collection,
      element: (
        <Shell>
          <Suspense>
            <Listing mode="collection" />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.brand,
      element: (
        <Shell>
          <Suspense>
            <Listing mode="brand" />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.search,
      element: (
        <Shell>
          <Suspense>
            <Listing mode="search" />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.product,
      element: (
        <Shell>
          <Suspense>
            <ProductPage />
          </Suspense>
        </Shell>
      ),
    },
    ...[
      routes.paths.account,
      routes.paths.reservations,
      routes.paths.reservation,
      routes.paths.changeReservation,
      routes.paths.purchases,
      routes.paths.credit,
      routes.paths.purchase,
      routes.paths.wishlist,
      routes.paths.accountEvents,
      routes.paths.alerts,
      routes.paths.hems,
      routes.paths.hem,
      routes.paths.profile,
      routes.paths.fit,
      routes.paths.notifications,
      routes.paths.signIn,
    ].map((path) => ({
      path,
      element: (
        <Shell>
          <Suspense>
            <Account />
          </Suspense>
        </Shell>
      ),
    })),
    {
      path: routes.paths.devLogin,
      element: (
        <Shell>
          <Suspense>
            <Account dev />
          </Suspense>
        </Shell>
      ),
    },
    {
      path: routes.paths.lookup,
      element: (
        <Shell>
          <Suspense>
            <Lookup />
          </Suspense>
        </Shell>
      ),
    },
    ...Object.entries({
      [routes.paths.letterArchive]: LetterArchivePage,
      [routes.paths.letterEdition]: LetterEdition,
      [routes.paths.lookbooks]: LookbookIndex,
      [routes.paths.lookbook]: LookbookArticle,
      [routes.paths.sizeGuide]: SizeGuideHub,
      [routes.paths.brands]: BrandDirectory,
      [routes.paths.help]: Help,
      [routes.paths.article]: HelpArticle,
      [routes.paths.journal]: Journal,
      [routes.paths.post]: JournalPost,
      [routes.paths.events]: Events,
      [routes.paths.event]: EventDetail,
      [routes.paths.booking]: Booking,
      [routes.paths.shops]: Shops,
      [routes.paths.shopDetail]: ShopDetail,
      [routes.paths.wineBar]: WineBar,
      [routes.paths.about]: About,
      [routes.paths.privacy]: Privacy,
      [routes.paths.terms]: Terms,
      [routes.paths.newsletter]: NewsletterConfirm,
      [routes.paths.newsletterPreferences]: NewsletterEmailAction,
      [routes.paths.confirmDeletion]: ConfirmAccountDeletion,
    }).map(([path, Page]) => ({
      path,
      element: (
        <Shell>
          <Page />
        </Shell>
      ),
    })),
    {
      path: '*',
      element: (
        <Shell>
          <Missing />
        </Shell>
      ),
    },
  ].map((entry) => ({ ...entry, errorElement: <RouteError /> })),
);
function Storefront() {
  const { i18n } = useTranslation();
  const media = useEditorial<MediaMap>('media');
  return (
    <PhotoContext.Provider
      value={{ images: media.data ?? {}, locale: i18n.resolvedLanguage === 'es' ? 'es' : 'en' }}
    >
      <RouterProvider router={router} />
    </PhotoContext.Provider>
  );
}
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={new QueryClient()}>
    <Storefront />
  </QueryClientProvider>,
);
