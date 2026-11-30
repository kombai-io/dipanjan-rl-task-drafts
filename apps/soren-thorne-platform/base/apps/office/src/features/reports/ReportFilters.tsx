import { Button, Input, Select } from '@st/ui';
import { useWorkParams } from '../work/work-params.ts';
import { useSearchParams } from 'react-router-dom';
import type {
  OfficeCollectionReport,
  OfficeDailyReport,
  OfficeReportRange,
  OfficeShop,
} from '@st/shared/contracts/office';
import { addDays, officeToday, useOperationsRead } from './operations-ui.tsx';

export function useReport<T extends OfficeDailyReport | OfficeCollectionReport>(
  report: string,
  failure: string,
) {
  const [search] = useSearchParams();
  const params = new URLSearchParams();
  for (const field of ['from', 'to']) {
    const value = search.get(field);
    if (value) params.set(field, value);
  }
  return {
    query: useOperationsRead<T>('reports/' + report + '?' + params, failure),
    selectedShop: search.get('shop') ?? '',
  };
}

export function ReportFilters({
  prefix,
  shops,
  range,
}: {
  prefix: string;
  shops: OfficeShop[];
  range?: OfficeReportRange;
}) {
  const { params: search, update } = useWorkParams(prefix);
  const to = search.get('to') || range?.to || officeToday();
  const first = new Date(to + 'T00:00:00Z');
  const from =
    search.get('from') || range?.from || (Number.isFinite(first.getTime()) ? addDays(to, -29) : '');
  const selectedShop = search.get('shop') ?? '';

  return (
    <form
      className="office-operations-controls"
      aria-label="Report filters"
      key={[from, to, selectedShop].join('/')}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        update(
          Object.fromEntries(
            ['from', 'to', 'shop'].map((key) => [key, String(form.get(key) ?? '')]),
          ),
        );
      }}
    >
      <Input name="from" type="date" label="From" defaultValue={from} required />
      <Input name="to" type="date" label="To" defaultValue={to} required />
      <Select name="shop" label="Shop" defaultValue={selectedShop}>
        <option value="">All shops</option>
        {shops.map((shop) => (
          <option value={shop.id} key={shop.id}>
            {shop.name}
          </option>
        ))}
        {selectedShop && !shops.some((shop) => shop.id === selectedShop) && (
          <option value={selectedShop}>{selectedShop}</option>
        )}
      </Select>
      <Button type="submit">Apply filters</Button>
    </form>
  );
}
