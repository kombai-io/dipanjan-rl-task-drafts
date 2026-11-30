import { Link, useLocation, useParams } from 'react-router-dom';
import type { OfficeStaffDetail } from '@st/shared/contracts/office';
import { monday, rotaShop, type RotaSheet } from '@st/shared/contracts/office-rota';
import { routes } from '../../routes.ts';
import { clockLabel } from '../work/RotaPage.tsx';
import { sentence } from '../../labels.ts';
import { PageHeader } from '../catalog/records.tsx';
import {
  addDays,
  OfficeDate,
  officeToday,
  OperationsState,
  roleLabel,
  useOperationsRead,
} from '../reports/operations-ui.tsx';

function Shifts({ shop, email }: { shop: string; email: string }) {
  const thisWeek = monday(officeToday());
  const weeks = [thisWeek, addDays(thisWeek, 7)];
  const reads = [
    useOperationsRead<RotaSheet>(
      'work/rota?' + new URLSearchParams({ shop, week: weeks[0] }),
      'Could not load the rota.',
    ),
    useOperationsRead<RotaSheet>(
      'work/rota?' + new URLSearchParams({ shop, week: weeks[1] }),
      'Could not load the rota.',
    ),
  ];
  return (
    <section className="panel" aria-labelledby="office-member-shifts">
      <div className="office-panel-head">
        <h2 id="office-member-shifts">Shifts</h2>
        <Link
          className="link-under"
          to={{ pathname: routes.url('rota'), search: new URLSearchParams({ shop }).toString() }}
        >
          Open the rota
        </Link>
      </div>
      {reads.map((query, index) => (
        <div key={weeks[index]} className="office-member-week">
          <h3>
            {index ? 'Next week' : 'This week'} · from <OfficeDate at={weeks[index]} />
          </h3>
          <OperationsState query={query} loading="Loading shifts…" />
          {query.data &&
            (() => {
              const shifts = query.data.shifts
                .filter((shift) => shift.email === email)
                .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
              return shifts.length ? (
                <table data-density="compact">
                  <caption>{(index ? 'Next week' : 'This week') + ' shifts'}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Day</th>
                      <th scope="col">Time</th>
                      <th scope="col">Duty</th>
                      <th scope="col">Cover</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shifts.map((shift) => (
                      <tr key={shift.id}>
                        <th scope="row">
                          <OfficeDate at={shift.date} />
                        </th>
                        <td>
                          {clockLabel(shift.start)}–{clockLabel(shift.end)}
                        </td>
                        <td>{shift.role}</td>
                        <td>{shift.cover ? sentence(shift.cover.state) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No shifts on the rota.</p>
              );
            })()}
        </div>
      ))}
    </section>
  );
}

export function StaffMemberPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const query = useOperationsRead<OfficeStaffDetail>(
    'staff/' + encodeURIComponent(id ?? ''),
    'Could not load this staff member.',
  );
  const data = query.data;
  const shop = data?.member.shopId ?? '';

  return (
    <>
      <PageHeader
        title={data?.member.name ?? 'Staff member'}
        parent={{
          to: { pathname: routes.url('staff'), search: state?.staffSearch ?? '' },
          label: 'Staff',
        }}
      />
      <OperationsState query={query} loading="Loading staff member…" />
      {data && (
        <>
          <section className="panel" aria-label="Staff details">
            <dl className="office-facts">
              <div>
                <dt>Email</dt>
                <dd>
                  <a className="link-under" href={'mailto:' + data.member.email}>
                    {data.member.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Shop</dt>
                <dd>{data.shop?.name ?? data.member.shopId ?? 'Head office'}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{roleLabel(data.member.role)}</dd>
              </div>
            </dl>
          </section>
          {rotaShop.safeParse(shop).success && <Shifts shop={shop} email={data.member.email} />}
        </>
      )}
    </>
  );
}
