import { MediaLibrary } from './features/catalog/MediaLibrary.tsx';
import { TranslationWorkbench } from './features/catalog/TranslationWorkbench.tsx';
import { Reconciliation } from './features/reports/Reconciliation.tsx';
import { LookbookList, LookbookStudio } from './features/content/LookbookStudio.tsx';
import { MerchGrid } from './features/catalog/MerchGrid.tsx';
import { TradingReport } from './features/reports/TradingReport.tsx';
import { NewsletterPage } from './features/work/NewsletterPage.tsx';
import { RotaPage } from './features/work/RotaPage.tsx';
import { SystemPage } from './features/work/SystemPage.tsx';
import { DeliveryHistory, Suppressions } from './features/messages/DeliveryHistory.tsx';
import { EventAttendance } from './features/work/EventAttendance.tsx';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { NavGroup, NavIcon, StaffEntry, type NavIconName } from '@st/ui';
import '@st/ui/styles.css';
import { routes } from './routes.ts';
import { PageHeader } from './features/catalog/records.tsx';
import {
  CatalogHomePage,
  ProductsPage,
  ProductPage,
  VariantsPage,
  SizesPage,
  BrandsPage,
  BrandPage,
  CollectionsPage,
  CollectionPage,
} from './features/catalog/pages.tsx';
import { JournalPage, PostPage, EventsPage, EventPage } from './features/content/pages.tsx';
import { CustomersPage } from './features/customers/CustomersPage.tsx';
import { OverviewPage } from './features/overview/OverviewPage.tsx';
import { CustomerPage } from './features/customers/CustomerPage.tsx';
import { StaffPage } from './features/staff/StaffPage.tsx';
import { StaffMemberPage } from './features/staff/StaffMemberPage.tsx';
import { ReportsPage } from './features/reports/ReportsPage.tsx';
import { ReservationsReportPage } from './features/reports/ReservationsReportPage.tsx';
import { CollectionsReportPage } from './features/reports/CollectionsReportPage.tsx';
import { PreviewPage } from './features/messages/PreviewPage.tsx';
import { SendLogPage } from './features/messages/SendLogPage.tsx';
import './office.css';

const pages = {
  translations: TranslationWorkbench,
  contentTranslations: TranslationWorkbench,
  merch: MerchGrid,
  reconciliation: Reconciliation,
  trading: TradingReport,
  newsletter: NewsletterPage,
  rota: RotaPage,
  system: SystemPage,
  deliveryHistory: DeliveryHistory,
  suppressions: Suppressions,
  home: OverviewPage,
  catalog: CatalogHomePage,
  products: ProductsPage,
  product: ProductPage,
  variants: VariantsPage,
  sizes: SizesPage,
  images: MediaLibrary,
  brands: BrandsPage,
  brand: BrandPage,
  collections: CollectionsPage,
  collection: CollectionPage,
  lookbooks: LookbookList,
  lookbook: LookbookStudio,
  journal: JournalPage,
  post: PostPage,
  events: EventsPage,
  event: EventPage,
  customers: CustomersPage,
  customer: CustomerPage,
  staff: StaffPage,
  staffMember: StaffMemberPage,
  reports: ReportsPage,
  byShop: ReservationsReportPage,
  collectionReport: CollectionsReportPage,
  preview: PreviewPage,
  sendLog: SendLogPage,
  attendance: EventAttendance,
  devLogin: OverviewPage,
} satisfies Record<keyof typeof routes.paths, ComponentType>;

const links = [
  [
    '',
    [
      ['home', 'Overview'],
      ['products', 'Catalog'],
      ['journal', 'Content'],
      ['customers', 'Customers'],
      ['reports', 'Reports'],
    ],
  ],
  [
    'Communications',
    [
      ['preview', 'Message preview'],
      ['sendLog', 'Send log'],
      ['newsletter', 'Newsletter'],
    ],
  ],
  [
    'Team',
    [
      ['staff', 'Staff'],
      ['rota', 'Rota'],
    ],
  ],
  ['Settings', [['system', 'System']]],
] as const;

const hubs: Partial<Record<keyof typeof routes.paths, (path: string) => boolean>> = {
  home: (path) => path === '/' || path === '/office',
  products: (path) => path.startsWith('/office/catalog'),
  journal: (path) => path.startsWith('/office/content'),
  customers: (path) => path.startsWith('/office/customers'),
  reports: (path) => path.startsWith('/office/reports'),
  sendLog: (path) =>
    path.startsWith('/office/messages') && !path.startsWith('/office/messages/preview'),
  staff: (path) => path.startsWith('/office/staff') && !path.startsWith('/office/staff/rota'),
};

const officeIcons: Record<(typeof links)[number][1][number][0], NavIconName> = {
  home: 'overview',
  products: 'catalog',
  journal: 'content',
  customers: 'customers',
  reports: 'reports',
  preview: 'preview',
  sendLog: 'sendLog',
  newsletter: 'newsletter',
  staff: 'staff',
  rota: 'rota',
  system: 'system',
};

function OfficeNav({ role }: { role: string }) {
  const { pathname } = useLocation();
  return (
    <nav className="shell-nav" aria-label="Back office">
      {links.map(([group, items]) => {
        const shown = items.filter(
          ([key]) => key !== 'system' || ['owner', 'engineering', 'developer'].includes(role),
        );
        return shown.length ? (
          <NavGroup key={group} label={group || undefined}>
            {shown.map(([key, label]) => (
              <Link
                key={key}
                to={routes.url(key)}
                aria-current={
                  (hubs[key]?.(pathname) ?? pathname.startsWith(routes.url(key)))
                    ? 'page'
                    : undefined
                }
              >
                <NavIcon name={officeIcons[key]} />
                {label}
              </Link>
            ))}
          </NavGroup>
        ) : null;
      })}
    </nav>
  );
}

function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" />
      <p>There is no back-office page at this address.</p>
      <p>
        <Link className="link-under" to={routes.url('products')}>
          Go to the catalog
        </Link>
      </p>
    </>
  );
}

function Workspace() {
  return (
    <StaffEntry area="office" nav={(staff) => <OfficeNav role={staff.role} />}>
      {() => (
        <>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            {(Object.keys(pages) as (keyof typeof pages)[]).map((key) => {
              const Page = pages[key];
              return <Route key={key} path={routes.paths[key]} element={<Page />} />;
            })}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </>
      )}
    </StaffEntry>
  );
}
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={new QueryClient()}>
    <BrowserRouter>
      <Workspace />
    </BrowserRouter>
  </QueryClientProvider>,
);
