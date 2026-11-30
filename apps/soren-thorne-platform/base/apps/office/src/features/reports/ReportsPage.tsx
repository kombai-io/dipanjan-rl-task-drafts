import { Link, useSearchParams } from 'react-router-dom';
import { routes } from '../../routes.ts';
import { PageHeader, Tabs } from '../catalog/records.tsx';

export function ReportLinks() {
  const [search] = useSearchParams();
  return (
    <Tabs
      label="Reports"
      links={[
        {
          to: { pathname: routes.url('byShop'), search: search.toString() },
          label: 'Reservations by shop and day',
        },
        {
          to: { pathname: routes.url('collectionReport'), search: search.toString() },
          label: 'Collected and expired',
        },
        { to: routes.url('trading'), label: 'Trading reports' },
        { to: routes.url('reconciliation'), label: 'Reservation reconciliation' },
      ]}
    />
  );
}

export function ReportHeader({ title }: { title: string }) {
  return <PageHeader title={title} tabs={<ReportLinks />} />;
}

const cards = [
  [
    'byShop',
    'Reservations by shop and day',
    'Reserved lines and pieces for each pickup shop, by the day they were reserved.',
  ],
  [
    'collectionReport',
    'Collected and expired',
    'How reserved lines ended at each shop: collected, expired, released early or cancelled.',
  ],
  [
    'trading',
    'Trading reports',
    'Sell-through, collections, no-shows, stock alerts, hem turnaround and returns, against an earlier period.',
  ],
  [
    'reconciliation',
    'Reservation reconciliation',
    'Website confirmations checked against the till register, reference by reference.',
  ],
] as const;

export function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports" />
      <ul className="office-report-cards" aria-label="Reports">
        {cards.map(([key, title, description]) => (
          <li key={key}>
            <Link to={routes.url(key)} aria-describedby={'report-' + key}>
              {title}
            </Link>
            <p id={'report-' + key}>{description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
