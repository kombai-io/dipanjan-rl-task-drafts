import { useWorkParams } from '../work/work-params.ts';
import { LineChart } from '@st/ui';
import { useMemo } from 'react';
import { DataTable, type DataColumn } from '@st/ui';
import type { OfficeDailyReport } from '@st/shared/contracts/office';
import { OfficeDate, officeDate, OperationsState, shopName } from './operations-ui.tsx';
import { ReportFilters, useReport } from './ReportFilters.tsx';
import { ReportHeader } from './ReportsPage.tsx';
import './reports.css';

type DailyRow = OfficeDailyReport['rows'][number];

export function ReservationsReportPage() {
  const { view, onViewChange } = useWorkParams('daily-reservations.');
  const { query, selectedShop } = useReport<OfficeDailyReport>(
    'reservations',
    'Could not load the reservations report.',
  );
  const data = query.data;
  const columns = useMemo<DataColumn<DailyRow>[]>(
    () => [
      {
        key: 'day',
        value: (r) => r.day,
        label: 'Reservation date',
        render: (row) => <OfficeDate at={row.day} />,
      },
      { key: 'shop', label: 'Shop', value: (row) => shopName(data?.shops ?? [], row.shopId) },
      { key: 'lines', value: (r) => r.lines, label: 'Reservation lines', num: true },
      { key: 'pieces', value: (r) => r.pieces, label: 'Pieces', num: true },
    ],
    [data],
  );
  const rows = data?.rows.filter((row) => !selectedShop || row.shopId === selectedShop) ?? [];

  return (
    <>
      <ReportHeader title="Reservations by shop and day" />
      <p className="office-intro">
        Lines are grouped by pickup shop and the date they were reserved in New York.
      </p>
      <ReportFilters prefix="daily-reservations." range={data} shops={data?.shops ?? []} />
      <OperationsState query={query} loading="Loading reservations report…" />
      {data &&
        (rows.length ? (
          <>
            <LineChart
              label="Reserved lines by day"
              formatLabel={(day) => officeDate(day)}
              points={Array.from(
                rows.reduce(
                  (days, row) => days.set(row.day, (days.get(row.day) ?? 0) + row.lines),
                  new Map<string, number>(),
                ),
              )
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([label, value]) => ({ label, value }))}
            />
            <DataTable
              label="Daily reservations"
              hideLabel
              firstColumnHeading
              empty="No records match that filter."
              noMatches="No records match that filter."
              clearLabel="Clear filter"
              view={view}
              onViewChange={onViewChange}
              searchLabel="Filter daily reservations"
              columns={columns}
              rows={rows}
              getKey={(r) => r.day + '/' + r.shopId}
            />
          </>
        ) : (
          <p>No reservation lines in this date range for the selected shops.</p>
        ))}
    </>
  );
}
