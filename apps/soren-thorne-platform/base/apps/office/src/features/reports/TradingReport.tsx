import { encodeCsv } from '@st/ui';
import { useState } from 'react';
import { Button, BarChart, DataTable, Select } from '@st/ui';
import {
  measures,
  type Measure,
  type TradingRow,
  type TradingSheet,
} from '@st/shared/contracts/office-trading';
import { ReportHeader } from './ReportsPage.tsx';
import { addDays, officeRange, officeToday, RangeField, type Range } from './operations-ui.tsx';
import { officeShops, shopLabel } from '../../labels.ts';
import { useWork, useWorkParams, WorkState, downloadText } from '../work/OfficeWork.tsx';
import './reports.css';

const shopOrder = (id: string) => {
  const index = officeShops.findIndex(([shop]) => shop === id);
  return index < 0 ? officeShops.length : index;
};

export function TradingReport() {
  const { params, update, view, onViewChange } = useWorkParams('report.');

  const end = officeToday();
  const from = params.get('from') || addDays(end, -29),
    to = params.get('to') || end;
  const kind = (params.get('kind') || 'collections') as Measure,
    group = params.get('group') || 'brand';
  const search = new URLSearchParams({ from, to, kind, group });
  for (const name of ['compareFrom', 'compareTo', 'shop'])
    if (params.get(name)) search.set(name, params.get(name)!);
  const query = useWork<TradingSheet>('work/trading?' + search);
  const [comparison, setComparison] = useState<Range>({
    from: params.get('compareFrom') || '',
    to: params.get('compareTo') || '',
  });
  const [error, setError] = useState('');
  const shownComparison =
    comparison.from || comparison.to
      ? comparison
      : { from: query.data?.compareFrom ?? '', to: query.data?.compareTo ?? '' };
  const value = (v: number | null, unit: string) =>
    v === null ? '—' : unit === '%' ? v + '%' : v + ' ' + unit;
  return (
    <>
      <ReportHeader title="Trading reports" />
      <div className="panel office-filter-panel office-trading-filters">
        <div className="office-filter-row">
          <Select label="Measure" value={kind} onChange={(e) => update({ kind: e.target.value })}>
            {Object.entries(measures).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          <Select
            label="Report location"
            value={params.get('shop') ?? ''}
            onChange={(e) => update({ shop: e.target.value })}
          >
            <option value="">All shops</option>
            {officeShops.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
          {kind === 'sell-through' && (
            <Select
              label="Group sales by"
              value={group}
              onChange={(e) => update({ group: e.target.value })}
            >
              <option value="brand">Brand</option>
              <option value="category">Category</option>
            </Select>
          )}
          <RangeField
            label="Reporting dates"
            value={{ from, to }}
            onChange={(r) => update({ from: r.from, to: r.to })}
          />
          <RangeField label="Compared with" value={shownComparison} onChange={setComparison} />
          <Button
            variant="outline"
            onClick={() => {
              const chosen = shownComparison;
              if (!chosen.from || !chosen.to || chosen.from > chosen.to) {
                setError('Enter both comparison dates in order.');
                return;
              }
              setError('');
              update({ compareFrom: chosen.from, compareTo: chosen.to });
            }}
          >
            Apply comparison
          </Button>
          {(params.get('compareFrom') || comparison.from) && (
            <Button
              variant="outline"
              onClick={() => {
                setComparison({ from: '', to: '' });
                setError('');
                update({ compareFrom: '', compareTo: '' });
              }}
            >
              Previous period
            </Button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
      <WorkState query={query} label="trading report">
        {(data) => {
          const rows = [...data.rows].sort(
            (a, b) =>
              shopOrder(a.shop) - shopOrder(b.shop) ||
              a.group.localeCompare(b.group, 'en', { sensitivity: 'base' }),
          );
          const single = new Set(rows.map((r) => r.group)).size === 1;
          const csv = () =>
            downloadText(
              kind + '-' + from + '.csv',
              encodeCsv([
                [
                  'Shop',
                  'Group',
                  data.numeratorLabel,
                  data.denominatorLabel,
                  data.unit,
                  'Previous ' + data.unit,
                ],
                ...rows.map((r) => [
                  shopLabel(r.shop),
                  r.group,
                  r.numerator,
                  r.denominator,
                  r.value,
                  r.prior,
                ]),
              ]),
            );
          return (
            <>
              <section className="panel office-trading-summary">
                <div className="office-panel-head">
                  <h2>{measures[data.kind]}</h2>
                  <p className="office-figure-line">
                    {officeRange(data.from, data.to)} · Compared with{' '}
                    {officeRange(data.compareFrom, data.compareTo)}
                  </p>
                </div>
                <p>{data.note}</p>
                <dl className="office-figures">
                  <div>
                    <dt>{params.get('shop') ? shopLabel(params.get('shop')!) : 'All shops'}</dt>
                    <dd>{value(data.total.value, data.unit)}</dd>
                  </div>
                  <div>
                    <dt>Previous period</dt>
                    <dd>{value(data.total.prior, data.unit)}</dd>
                  </div>
                </dl>
              </section>
              <BarChart
                label={measures[kind] + ' by shop and group (' + data.unit + ')'}
                orientation={kind === 'sell-through' ? 'horizontal' : 'vertical'}
                points={rows
                  .filter((r) => r.value !== null)
                  .map((r) =>
                    kind === 'sell-through'
                      ? { group: shopLabel(r.shop), label: r.group, value: r.value! }
                      : {
                          label: single ? shopLabel(r.shop) : shopLabel(r.shop) + ' · ' + r.group,
                          value: r.value!,
                        },
                  )}
              />
              <DataTable
                view={view}
                onViewChange={onViewChange}
                label="Report figures"
                rows={rows}
                getKey={(r: TradingRow) => r.key}
                empty="No activity in these dates. Choose another period."
                action={
                  <Button variant="outline" onClick={csv}>
                    Export report
                  </Button>
                }
                footer={
                  rows.length > 1 && (
                    <tr>
                      <th scope="row" colSpan={2}>
                        {params.get('shop') ? shopLabel(params.get('shop')!) : 'All shops'}
                      </th>
                      <td className="num">{Number(data.total.numerator.toFixed(2))}</td>
                      <td className="num">{data.total.denominator}</td>
                      <td className="num">{data.total.value ?? '—'}</td>
                      <td className="num">{data.total.prior ?? '—'}</td>
                    </tr>
                  )
                }
                columns={[
                  { key: 'shop', label: 'Shop', value: (r) => shopLabel(r.shop) },
                  { key: 'group', label: 'Group', value: (r) => r.group },
                  {
                    key: 'numerator',
                    label: data.numeratorLabel,
                    value: (r) => Number(r.numerator.toFixed(2)),
                    num: true,
                  },
                  {
                    key: 'denominator',
                    label: data.denominatorLabel,
                    value: (r) => r.denominator,
                    num: true,
                  },
                  {
                    key: 'value',
                    label: 'Current ' + data.unit,
                    value: (r) => r.value ?? '—',
                    num: true,
                  },
                  {
                    key: 'prior',
                    label: 'Previous ' + data.unit,
                    value: (r) => r.prior ?? '—',
                    num: true,
                  },
                ]}
              />
            </>
          );
        }}
      </WorkState>
    </>
  );
}
