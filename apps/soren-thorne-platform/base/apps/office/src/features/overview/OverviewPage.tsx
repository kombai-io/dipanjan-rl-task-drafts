import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { BookListing } from '@st/shared/contracts/lookbook';
import type { Campaign } from '@st/shared/contracts/office-newsletter';
import type { ListedPost } from '@st/shared/contracts/office-studio';
import type { TranslationPage } from '@st/shared/contracts/translation';
import { routes } from '../../routes.ts';
import { PageHeader } from '../catalog/records.tsx';
import { useWork } from '../work/OfficeWork.tsx';
import { officeDate } from '../reports/operations-ui.tsx';
import './overview.css';

type Read<T> = ReturnType<typeof useWork<T>>;

/** A figure that links to the page where the work is done. */
function Item<T>({
  read,
  count,
  to,
  children,
}: {
  read: Read<T>;
  count(data: T): number;
  to: string;
  children(n: number): ReactNode;
}) {
  if (read.isPending) return <li className="office-overview-pending">Loading…</li>;
  if (read.isError || read.data === undefined) return <li>Not available just now.</li>;
  const n = count(read.data);
  return (
    <li>
      <Link to={to}>
        <strong>{n.toLocaleString('en-US')}</strong> {children(n)}
      </Link>
    </li>
  );
}

const missing = 'status=Missing+Spanish&pageSize=25';

export function OverviewPage() {
  const session = useWork<{ role: string }>('session');
  const system = ['owner', 'developer', 'engineering'].includes(session.data?.role ?? '');
  const catalogCopy = useWork<TranslationPage>('work/translations?area=catalog&' + missing);
  const editorialCopy = useWork<TranslationPage>('work/translations?area=content&' + missing);
  const posts = useWork<ListedPost[]>('content/journal');
  const books = useWork<BookListing[]>('work/lookbooks');
  const letters = useWork<Campaign[]>('work/newsletter/campaigns');
  const failed = useWork<{ total: number }>('messages/log?status=failed&pageSize=25');
  const suppressed = useWork<unknown[]>('provider/suppressions');
  const dead = useWork<{ total: number }>('jobs?state=dead&pageSize=25', system);
  const next = letters.data
    ?.filter((c) => c.state === 'scheduled' && c.sendAt)
    .sort((a, b) => a.sendAt!.localeCompare(b.sendAt!))[0];
  return (
    <>
      <PageHeader title="Overview" />
      <div className="office-overview">
        <section className="panel" aria-labelledby="overview-copy">
          <h2 id="overview-copy">Spanish copy</h2>
          <ul>
            <Item
              read={catalogCopy}
              count={(d) => d.total}
              to={routes.url('translations') + '?status=Missing+Spanish'}
            >
              {(n) =>
                n === 1 ? 'catalog field without Spanish' : 'catalog fields without Spanish'
              }
            </Item>
            <Item
              read={editorialCopy}
              count={(d) => d.total}
              to={routes.url('contentTranslations') + '?status=Missing+Spanish'}
            >
              {(n) =>
                n === 1 ? 'editorial field without Spanish' : 'editorial fields without Spanish'
              }
            </Item>
          </ul>
        </section>
        <section className="panel" aria-labelledby="overview-scheduled">
          <h2 id="overview-scheduled">Scheduled</h2>
          <ul>
            <Item
              read={posts}
              count={(d) => d.filter((p) => p.status === 'scheduled').length}
              to={routes.url('journal')}
            >
              {(n) => (n === 1 ? 'journal post' : 'journal posts')}
            </Item>
            <Item
              read={books}
              count={(d) => d.filter((b) => b.state === 'scheduled').length}
              to={routes.url('lookbooks')}
            >
              {(n) => (n === 1 ? 'lookbook' : 'lookbooks')}
            </Item>
            <Item
              read={letters}
              count={(d) => d.filter((c) => c.state === 'scheduled').length}
              to={routes.url('newsletter')}
            >
              {(n) => (n === 1 ? 'newsletter' : 'newsletters')}
            </Item>
          </ul>
          {next && <p>Next letter: {officeDate(next.sendAt!, true)}</p>}
        </section>
        <section className="panel" aria-labelledby="overview-deliveries">
          <h2 id="overview-deliveries">Deliveries</h2>
          <ul>
            <Item
              read={failed}
              count={(d) => d.total}
              to={routes.url('sendLog') + '?status=failed'}
            >
              {(n) => (n === 1 ? 'message failed or bounced' : 'messages failed or bounced')}
            </Item>
            <Item read={suppressed} count={(d) => d.length} to={routes.url('suppressions')}>
              {(n) => (n === 1 ? 'suppressed address' : 'suppressed addresses')}
            </Item>
          </ul>
        </section>
        {system && (
          <section className="panel" aria-labelledby="overview-system">
            <h2 id="overview-system">System</h2>
            <ul>
              <Item read={dead} count={(d) => d.total} to={routes.url('system') + '?tab=jobs'}>
                {(n) => (n === 1 ? 'job waiting for replay' : 'jobs waiting for replay')}
              </Item>
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
