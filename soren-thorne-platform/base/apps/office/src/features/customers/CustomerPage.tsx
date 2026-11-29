import { useLocation, useParams } from 'react-router-dom';
import { Price } from '@st/ui';
import type { OfficeCustomerDetail } from '@st/shared/contracts/office';
import { routes } from '../../routes.ts';
import { plural } from '../../labels.ts';
import { PageHeader } from '../catalog/records.tsx';
import {
  OfficeDate,
  OperationsState,
  shopName,
  useOperationsRead,
} from '../reports/operations-ui.tsx';
import './customers.css';

function ReservationHistory({
  reservations,
  shops,
}: Pick<OfficeCustomerDetail, 'reservations' | 'shops'>) {
  return (
    <section className="panel office-history" aria-labelledby="office-customer-reservations">
      <h2 id="office-customer-reservations">Reservations</h2>
      {reservations.length ? (
        <div className="kit-scroll">
          <table data-density="compact" className="office-grouped">
            <caption>Reservation lines</caption>
            <thead>
              <tr>
                <th scope="col">Piece</th>
                <th scope="col">Size</th>
                <th scope="col" className="num">
                  Quantity
                </th>
                <th scope="col">Pickup shop</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            {reservations.map((row) => (
              <tbody key={row.ref}>
                <tr className="office-group-row">
                  <th scope="rowgroup" colSpan={5}>
                    <span className="office-group-ref">{row.ref}</span>
                    <span>
                      Reserved <OfficeDate at={row.createdAt} withTime />
                    </span>
                    <span>{plural(row.items.length, 'line')}</span>
                  </th>
                </tr>
                {row.items.map((item) => (
                  <tr key={row.ref + '/' + item.id}>
                    <td>{item.name}</td>
                    <td>{item.size}</td>
                    <td className="num">{item.qty}</td>
                    <td>{shopName(shops, item.storeId)}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      ) : (
        <p>No reservations on this account.</p>
      )}
    </section>
  );
}

function PurchaseHistory({ purchases, shops }: Pick<OfficeCustomerDetail, 'purchases' | 'shops'>) {
  return (
    <section className="panel office-history" aria-labelledby="office-customer-purchases">
      <h2 id="office-customer-purchases">In-shop purchases</h2>
      {purchases.length ? (
        <div className="kit-scroll">
          <table data-density="compact">
            <caption>Purchase history</caption>
            <thead>
              <tr>
                <th scope="col">Purchased</th>
                <th scope="col">Shop</th>
                <th scope="col">Pieces</th>
                <th scope="col" className="num">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase) => (
                <tr key={purchase.id}>
                  <th scope="row">
                    <OfficeDate at={purchase.at} withTime />
                  </th>
                  <td>{shopName(shops, purchase.shopId)}</td>
                  <td>
                    <ul className="office-plain-list">
                      {purchase.items.map((item, i) => (
                        <li key={item.slug + '/' + item.size + '/' + i}>
                          {item.name} · {item.size} · {item.qty} × <Price amount={item.price} />
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="num">
                    <Price
                      amount={purchase.items.reduce((sum, item) => sum + item.qty * item.price, 0)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No in-shop purchases on this account.</p>
      )}
    </section>
  );
}

export function CustomerPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const query = useOperationsRead<OfficeCustomerDetail>(
    'customers/' + encodeURIComponent(id ?? ''),
    'Could not load this customer.',
  );
  const data = query.data;
  const customer = data?.customer;

  return (
    <>
      <PageHeader
        title={customer?.name ?? 'Customer profile'}
        parent={{
          to: { pathname: routes.url('customers'), search: state?.customerSearch ?? '' },
          label: 'Customers',
        }}
      />
      <OperationsState query={query} loading="Loading customer profile…" />
      {data && customer && (
        <>
          <section className="panel" aria-label="Contact details">
            <dl className="office-facts">
              <div>
                <dt>Email</dt>
                <dd>
                  <a className="link-under" href={'mailto:' + customer.email}>
                    {customer.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{customer.phone || '—'}</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>{customer.locale === 'es' ? 'Spanish' : 'English'}</dd>
              </div>
              <div>
                <dt>Home shop</dt>
                <dd>{shopName(data.shops, customer.homeShop)}</dd>
              </div>
              <div>
                <dt>Joined</dt>
                <dd>
                  <OfficeDate at={customer.joinedAt} />
                </dd>
              </div>
            </dl>
          </section>
          <ReservationHistory reservations={data.reservations} shops={data.shops} />
          <PurchaseHistory purchases={data.purchases} shops={data.shops} />
        </>
      )}
    </>
  );
}
