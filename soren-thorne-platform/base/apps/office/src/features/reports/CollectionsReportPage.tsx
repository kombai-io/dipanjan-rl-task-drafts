import type { OfficeCollectionReport } from '@st/shared/contracts/office';
import { OperationsState, shopName } from './operations-ui.tsx';
import { ReportFilters, useReport } from './ReportFilters.tsx';
import { ReportHeader } from './ReportsPage.tsx';
import './reports.css';

const outcomes = [
  ['collected', 'Collected'],
  ['expired', 'Expired'],
  ['holding', 'Holding'],
  ['released', 'Released early'],
  ['cancelled', 'Cancelled'],
] as const;

export function CollectionsReportPage() {
  const { query, selectedShop } = useReport<OfficeCollectionReport>(
    'collections',
    'Could not load the collections report.',
  );
  const data = query.data;
  const order = (id: string) => {
    const index = data?.shops.findIndex((shop) => shop.id === id) ?? -1;
    return index < 0 ? Number.MAX_SAFE_INTEGER : index;
  };
  const rows = (
    data?.rows.filter((row) => !selectedShop || row.shopId === selectedShop) ?? []
  ).sort((a, b) => order(a.shopId) - order(b.shopId));
  const hasReservations = rows.some(
    (row) => row.collected + row.expired + row.holding + row.released + row.cancelled > 0,
  );
  const total = (key: (typeof outcomes)[number][0]) => rows.reduce((sum, row) => sum + row[key], 0);

  return (
    <>
      <ReportHeader title="Collected and expired" />
      <p className="office-intro">
        Compare outcomes for lines reserved in this date range. Each pickup shop’s hold window
        determines when its lines expire.
      </p>
      <ReportFilters prefix="collection-outcomes." range={data} shops={data?.shops ?? []} />
      <OperationsState query={query} loading="Loading collections report…" />
      {data &&
        (hasReservations ? (
          <section className="panel" aria-label="Collection outcomes">
            <table data-density="compact" className="office-plain-table">
              <caption>Collection outcomes</caption>
              <thead>
                <tr>
                  <th scope="col">Shop</th>
                  {outcomes.map(([key, label]) => (
                    <th scope="col" key={key} className="num">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.shopId}>
                    <th scope="row">{shopName(data.shops, row.shopId)}</th>
                    {outcomes.map(([key]) => (
                      <td key={key} className="num">
                        {row[key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {rows.length > 1 && (
                <tfoot>
                  <tr>
                    <th scope="row">All shops</th>
                    {outcomes.map(([key]) => (
                      <td key={key} className="num">
                        {total(key)}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </section>
        ) : (
          <p>No reservation lines in this date range for the selected shops.</p>
        ))}
    </>
  );
}
