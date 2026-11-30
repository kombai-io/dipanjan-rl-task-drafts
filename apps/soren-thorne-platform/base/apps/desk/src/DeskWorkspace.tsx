import {
  CallbackList,
  CallbackIntake,
  CallbackDetail,
} from './features/requests/CustomerRequests.tsx';
import { useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { NavGroup, NavIcon, type NavIconName } from '@st/ui';
import { CounterHours, PageMissing, RequestFeedback } from './DeskParts.tsx';
import { useDeskData, type CounterResponse } from './desk-data.ts';
import type { Staff } from './api.ts';
import { useDeskShortcuts } from './DeskLists.tsx';
import { DeliveriesPage, DeliveryPage } from './features/receiving/Deliveries.tsx';
import { CountPage, CountsPage } from './features/counts/Counts.tsx';
import { HoldSlipPage } from './features/slips/HoldSlip.tsx';
import { ReturnReceiptPage, ReturnsPage, ReturnSlipPage } from './features/returns/Returns.tsx';
import {
  GiftCardsPage,
  GiftCardIssuePage,
  GiftCardPage,
  GiftCardInsertPage,
} from './features/gift-cards/GiftCards.tsx';
import { IssuePage, IssuesPage, NewIssuePage } from './features/issues/Issues.tsx';
import { DeskEventPage, DeskEventsPage } from './features/events/Events.tsx';
import { HemsPage } from './features/hems/HemsPage.tsx';
import { routes } from './routes.ts';
import { TodayPage } from './features/today/TodayPage.tsx';
import { ReservationPage } from './features/reservation/ReservationPage.tsx';
import { StockPage } from './features/stock/StockPage.tsx';
import { CustomerPage, CustomersPage } from './features/customers/CustomersPage.tsx';
import { DayPage, HoldRailPage, PicklistPage } from './features/reports/Reports.tsx';

const navigation = [
  [
    'Counter',
    [
      ['today', 'Today'],
      ['rail', 'Hold rail'],
      ['picklist', 'Pick list'],
      ['day', 'End of day'],
    ],
  ],
  [
    'Back room',
    [
      ['stock', 'Stock'],
      ['deliveries', 'Deliveries'],
      ['counts', 'Counts'],
    ],
  ],
  [
    'Service',
    [
      ['customers', 'Customers'],
      ['requests', 'Customer requests'],
      ['returns', 'Returns'],
      ['giftCards', 'Gift cards'],
      ['hems', 'Hems'],
    ],
  ],
  [
    'Shift',
    [
      ['issues', 'Issues'],
      ['deskEvents', 'Events'],
    ],
  ],
] as const;

const deskIcons: Record<(typeof navigation)[number][1][number][0], NavIconName> = {
  today: 'today',
  rail: 'rail',
  picklist: 'picklist',
  day: 'day',
  stock: 'stock',
  deliveries: 'deliveries',
  counts: 'counts',
  customers: 'customers',
  requests: 'requests',
  returns: 'returns',
  giftCards: 'giftCards',
  hems: 'hems',
  issues: 'issues',
  deskEvents: 'events',
};

export function DeskNavigation({ pathname }: { pathname: string }) {
  return (
    <nav className="shell-nav desk-no-print" aria-label="Shop Desk">
      {navigation.map(([group, links]) => (
        <NavGroup key={group} label={group}>
          {links.map(([key, label]) => (
            <NavLink
              key={key}
              to={routes.url(key)}
              end={key === 'today'}
              aria-current={pathname === '/' && key === 'today' ? 'page' : undefined}
            >
              <NavIcon name={deskIcons[key]} />
              {label}
            </NavLink>
          ))}
        </NavGroup>
      ))}
    </nav>
  );
}

export function DeskWorkspace({ at, pathname, user }: { at: Date; pathname: string; user: Staff }) {
  const area = useRef<HTMLDivElement>(null);
  useDeskShortcuts(area);
  const route = routes.match(pathname === '/' ? routes.paths.today : pathname);
  const counter = useDeskData<CounterResponse>(
    '/api/desk/counter',
    at,
    'Could not load counter hours.',
  );

  return (
    <>
      <div className="desk-context">
        {counter.data && <CounterHours counter={counter.data.counter} />}
        <RequestFeedback
          pending={counter.isPending}
          error={counter.error}
          retry={counter.refetch}
          label="Loading counter hours…"
        />
      </div>
      <div ref={area}>{deskPage(route, at, user)}</div>
    </>
  );
}

function deskPage(route: ReturnType<typeof routes.match>, at: Date, user: Staff) {
  switch (route?.key) {
    case 'requests':
      return <CallbackList at={at} />;
    case 'requestNew':
      return <CallbackIntake at={at} user={user} />;
    case 'request':
      return (
        <CallbackDetail key={route.params.id} id={route.params.id ?? ''} at={at} user={user} />
      );
    case 'today':
      return <TodayPage at={at} />;
    case 'reservation':
      return (
        <ReservationPage key={route.params.ref} at={at} user={user} refCode={route.params.ref!} />
      );
    case 'deliveries':
      return <DeliveriesPage at={at} />;
    case 'delivery':
      return <DeliveryPage key={route.params.id} at={at} id={route.params.id!} user={user} />;
    case 'slip':
      return <HoldSlipPage at={at} refCode={route.params.ref!} />;
    case 'returns':
      return <ReturnsPage at={at} />;
    case 'returnReceipt':
      return <ReturnReceiptPage key={route.params.id} at={at} id={route.params.id!} user={user} />;
    case 'returnSlip':
      return <ReturnSlipPage at={at} id={route.params.id!} />;
    case 'giftCards':
      return <GiftCardsPage at={at} />;
    case 'giftCardIssue':
      return <GiftCardIssuePage />;
    case 'giftCard':
      return (
        <GiftCardPage key={route.params.number} at={at} number={route.params.number!} user={user} />
      );
    case 'giftCardInsert':
      return <GiftCardInsertPage at={at} number={route.params.number!} />;
    case 'issues':
      return <IssuesPage at={at} />;
    case 'issueNew':
      return <NewIssuePage at={at} user={user} />;
    case 'issue':
      return <IssuePage key={route.params.id} at={at} id={route.params.id!} user={user} />;
    case 'deskEvents':
      return <DeskEventsPage at={at} />;
    case 'deskEvent':
      return <DeskEventPage key={route.params.slug} at={at} slug={route.params.slug!} />;
    case 'counts':
      return <CountsPage at={at} />;
    case 'count':
      return <CountPage key={route.params.id} at={at} id={route.params.id!} user={user} />;
    case 'stock':
      return <StockPage at={at} />;
    case 'customers':
      return <CustomersPage at={at} />;
    case 'customer':
      return <CustomerPage at={at} user={user} key={route.params.id} id={route.params.id!} />;
    case 'rail':
      return <HoldRailPage at={at} user={user} />;
    case 'hems':
    case 'hemIntake':
    case 'hemRound':
    case 'hem':
      return <HemsPage at={at} />;
    case 'day':
      return <DayPage at={at} />;
    case 'picklist':
      return <PicklistPage at={at} />;
    default:
      return <PageMissing />;
  }
}
