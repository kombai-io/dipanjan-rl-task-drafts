import { Link } from 'react-router-dom';
import { Table } from '@st/ui';
import type { ReservationItem } from '@st/shared/types';
import { DeskTime, PageHead, PrintButton, PrintSet, RequestFeedback } from '../../DeskParts.tsx';
import { EmptyDesk, useDeskParams } from '../../DeskLists.tsx';
import { pieceName, useCatalog, useDeskData } from '../../desk-data.ts';
import { routes } from '../../routes.ts';

type Slip = {
  ref: string;
  customer: string;
  items: ReservationItem[];
  collectBy: string;
  shop: { address: string; hours: string; place: string };
};

export function slipPath(refs: string[]) {
  const [first, ...rest] = refs;
  const path = routes.url('slip', { ref: first });
  return rest.length
    ? path + '?' + new URLSearchParams({ refs: [first, ...rest].join(',') })
    : path;
}

export function HoldSlipPage({ at, refCode }: { at: Date; refCode: string }) {
  const { params } = useDeskParams();
  const refs = (params.get('refs') ?? '')
    .split(',')
    .map((ref) => ref.trim().toUpperCase())
    .filter((ref) => /^ST-[A-Z0-9]{4}$/.test(ref));
  const combined = [...new Set([refCode, ...refs])].slice(0, 50);
  const bulk = combined.length > 1;
  const requested = bulk
    ? '/api/desk/slips?' + new URLSearchParams({ refs: combined.join(',') })
    : '/api/desk/slips/' + encodeURIComponent(refCode);
  const data = useDeskData<Slip | Slip[]>(requested, at, 'Could not load the hold slip.');
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const slips = data.data ? (Array.isArray(data.data) ? data.data : [data.data]) : [];
  const back = bulk ? routes.url('rail') : routes.url('reservation', { ref: refCode });

  return (
    <div className="desk-slip-set">
      <div className="desk-no-print">
        <PageHead
          title={bulk ? 'Hold slips' : 'Hold slip'}
          back={{ to: back, label: bulk ? 'Back to hold rail' : 'Back to reservation' }}
        >
          {slips.length > 0 && <PrintButton label={bulk ? 'Print slips' : 'Print slip'} />}
        </PageHead>
        <RequestFeedback
          pending={data.isPending}
          error={data.error}
          retry={data.refetch}
          label="Loading hold slip…"
        />
        <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      </div>
      {data.data &&
        (slips.length ? (
          <PrintSet label={bulk ? 'Print hold slips' : 'Print hold slip'}>
            {slips.map((slip) => (
              <article key={slip.ref} className="desk-slip" aria-labelledby={slip.ref + '-heading'}>
                <header>
                  <p className="micro">Søren &amp; Thorne · {slip.shop.place}</p>
                  <h2 id={slip.ref + '-heading'}>{slip.customer}</h2>
                  <p className="mono">{slip.ref}</p>
                </header>
                <dl className="desk-facts">
                  <dt>Collect by</dt>
                  <dd>
                    <DeskTime at={slip.collectBy} />
                  </dd>
                  <dt>Address</dt>
                  <dd>{slip.shop.address}</dd>
                  <dt>Hours</dt>
                  <dd>{slip.shop.hours}</dd>
                </dl>
                <Table
                  caption={'Pieces for ' + slip.ref}
                  density="compact"
                  className="desk-table desk-slip-lines"
                >
                  <thead>
                    <tr>
                      <th scope="col">Piece</th>
                      <th scope="col">Size</th>
                      <th scope="col">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slip.items.map((item) => (
                      <tr key={item.id}>
                        <th scope="row">{pieceName(item.slug, names)}</th>
                        <td>{item.size}</td>
                        <td>{item.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <p>Pieces are held for 48 hours from when they’re ready.</p>
              </article>
            ))}
          </PrintSet>
        ) : (
          <EmptyDesk
            action={
              <Link className="link-under" to={back}>
                Return to the rail
              </Link>
            }
          >
            There are no slips to print.
          </EmptyDesk>
        ))}
    </div>
  );
}
