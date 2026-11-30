import { useWorkParams } from '../work/work-params.ts';
import { encodeCsv } from '@st/ui';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../routes.ts';
import { CatalogHeader } from './pages.tsx';
import { plural } from '../../labels.ts';
import { OfficeDate } from '../reports/operations-ui.tsx';
import { Button, Input, Select, FileDrop, DataTable, ConfirmDialog, Price } from '@st/ui';
import type { Stock } from '@st/shared/types';
import {
  csvMerch,
  merchCsv,
  merchFields,
  type MerchSheet,
  type MerchFields,
} from '@st/shared/contracts/office-merch';
import {
  WorkState,
  useWork,
  officeRequest,
  useWorkAction,
  useOptimisticWork,
  downloadText,
} from '../work/OfficeWork.tsx';
type SizeRow = MerchSheet['products'][number] & { size: string };
export function MerchGrid() {
  const { view, onViewChange } = useWorkParams('grid.');
  const catalog = useWork<MerchSheet>('work/merch'),
    stock = useWork<{ stock: Stock; shops: { id: string; name: string }[] }>('work/merch/stock');
  const [chosen, select] = useState(new Set<string>()),
    [field, setField] = useState<keyof MerchFields>('price'),
    [value, setValue] = useState(''),
    [problem, setProblem] = useState(''),
    [confirm, setConfirm] = useState(false),
    [importing, setImporting] = useState(false);
  const action = useWorkAction();
  const optimistic = useOptimisticWork<MerchSheet>('work/merch');
  function parse() {
    const input =
      field === 'collections'
        ? value
            .split('|')
            .map((x) => x.trim())
            .filter(Boolean)
        : field === 'isNew'
          ? value === 'true'
          : field === 'price' || field === 'featuredOrder'
            ? value
              ? Number(value)
              : null
            : value || null;
    const checked = merchFields.shape[field].safeParse(input);
    if (!checked.success) {
      setProblem(checked.error.issues[0].message);
      return;
    }
    setProblem('');
    return { [field]: checked.data };
  }
  return (
    <>
      <CatalogHeader title="Merchandising grid" />
      <WorkState query={catalog} label="merchandising grid">
        {(data) => {
          const rows: SizeRow[] = data.products.flatMap((p) =>
            p.sizes.map((size) => ({ ...p, size })),
          );
          const selected = data.products.filter((p) =>
            p.sizes.some((s) => chosen.has(p.slug + '/' + s)),
          );
          function csv() {
            const products = selected.length ? selected : data.products;
            downloadText(
              'merchandising.csv',
              encodeCsv([
                merchCsv,
                ...products.map((p) => [
                  p.slug,
                  p.price,
                  p.collections.join('|'),
                  String(p.isNew),
                  p.featuredOrder,
                  p.arrivalDate,
                ]),
              ]),
            );
          }
          return (
            <>
              <section className="work-controls office-toolbar" aria-label="Grid tools">
                <div className="office-toolbar-group">
                  <Select
                    label="Bulk edit field"
                    value={field}
                    onChange={(e) => {
                      setField(e.target.value as keyof MerchFields);
                      setValue('');
                      setProblem('');
                    }}
                  >
                    {Object.entries({
                      price: 'Price',
                      collections: 'Manual collections',
                      isNew: 'New flag',
                      featuredOrder: 'Featured order',
                      arrivalDate: 'Arrival date',
                    }).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </Select>
                  {field === 'isNew' ? (
                    <Select
                      label="New value"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                    >
                      <option value="">Choose</option>
                      <option value="true">New</option>
                      <option value="false">Regular</option>
                    </Select>
                  ) : (
                    <Input
                      label={
                        field === 'collections'
                          ? 'Manual collection IDs, separated by |'
                          : 'New value'
                      }
                      value={value}
                      error={problem}
                      type={
                        field === 'arrivalDate'
                          ? 'date'
                          : field === 'collections'
                            ? 'text'
                            : 'number'
                      }
                      onBlur={parse}
                      onChange={(e) => setValue(e.target.value)}
                    />
                  )}
                  <Button
                    disabled={action.pending || !selected.length}
                    onClick={() => {
                      const patch = parse();
                      if (patch)
                        void action.submit(
                          () =>
                            officeRequest('work/merch', 'POST', {
                              rows: selected.map((p) => ({
                                slug: p.slug,
                                version: p.version,
                                patch,
                              })),
                            }),
                          'Bulk edit saved.',
                          () => select(new Set()),
                          optimistic((sheet) => ({
                            ...sheet,
                            products: sheet.products.map((p) =>
                              selected.some((row) => row.slug === p.slug) ? { ...p, ...patch } : p,
                            ),
                          })),
                        );
                    }}
                  >
                    Apply to {plural(selected.length, 'product')}
                  </Button>
                  {data.last && (
                    <Button variant="outline" onClick={() => setConfirm(true)}>
                      Undo last edit
                    </Button>
                  )}
                </div>
                <div className="office-toolbar-group">
                  <Button
                    variant="outline"
                    aria-expanded={importing}
                    onClick={() => setImporting(!importing)}
                  >
                    {importing ? 'Close import' : 'Import CSV'}
                  </Button>
                  <Button variant="outline" onClick={csv}>
                    Export CSV
                  </Button>
                </div>
              </section>
              {field === 'collections' && (
                <p className="office-toolbar-note">
                  Manual collections:{' '}
                  {data.collections.map((c) => c.title + ' (' + c.id + ')').join(', ') || 'None'}
                </p>
              )}
              {confirm && data.last && (
                <ConfirmDialog
                  open
                  title="Undo bulk edit"
                  cancelLabel="Keep edit"
                  confirmLabel="Confirm undo"
                  pending={action.pending}
                  onClose={() => setConfirm(false)}
                  onConfirm={() =>
                    void action.submit(
                      () =>
                        officeRequest('work/merch/undo', 'POST', {
                          id: data.last!.id,
                          version: data.last!.version,
                        }),
                      'Bulk edit reversed.',
                      () => setConfirm(false),
                    )
                  }
                >
                  <p>
                    Restore the fields on {plural(data.last.count, 'product')} changed by{' '}
                    {data.last.actor}?
                  </p>
                </ConfirmDialog>
              )}
              {action.feedback}
              {importing && (
                <div className="office-csv-import">
                  <FileDrop
                    label="Import catalog CSV"
                    headers={merchCsv}
                    validate={(row) => {
                      try {
                        csvMerch(row, data.products, data.collections);
                      } catch (e) {
                        return (e as Error).message;
                      }
                    }}
                    onImport={async (rows) => {
                      await officeRequest('work/merch', 'POST', {
                        rows: rows.map((r) => csvMerch(r, data.products, data.collections)),
                      });
                      await catalog.refetch();
                    }}
                  />
                </div>
              )}
              {stock.isPending && <p role="status">Loading live stock…</p>}
              {stock.isError && (
                <p role="alert">
                  Live stock is unavailable.{' '}
                  <Button onClick={() => void stock.refetch()}>Retry stock</Button>
                </p>
              )}
              <DataTable
                view={view}
                onViewChange={onViewChange}
                label="Products by size"
                hideLabel
                rows={rows}
                getKey={(p) => p.slug + '/' + p.size}
                empty="The catalog has no size rows yet."
                selection={chosen}
                onSelectionChange={select}
                columns={[
                  {
                    key: 'name',
                    label: 'Piece',
                    value: (p) => p.name,
                    render: (p) => (
                      <Link className="link-under" to={routes.url('product', { slug: p.slug })}>
                        {p.name}
                      </Link>
                    ),
                  },
                  { key: 'brand', label: 'Brand', value: (p) => p.brand },
                  { key: 'size', label: 'Size', value: (p) => p.size },
                  {
                    key: 'price',
                    num: true,
                    label: 'Price',
                    value: (p) => p.price,
                    render: (p) => <Price amount={p.price} />,
                  },
                  {
                    key: 'collections',
                    label: 'Collections',
                    value: (p) => p.collections.join(', '),
                  },
                  { key: 'isNew', label: 'New', value: (p) => (p.isNew ? 'New' : '—') },
                  {
                    key: 'featuredOrder',
                    num: true,
                    label: 'Featured order',
                    value: (p) => p.featuredOrder ?? '—',
                  },
                  {
                    key: 'arrivalDate',
                    label: 'Arrival',
                    value: (p) => p.arrivalDate ?? '—',
                    render: (p) => (p.arrivalDate ? <OfficeDate at={p.arrivalDate} /> : '—'),
                  },
                  ...(stock.data?.shops ?? []).map((s) => ({
                    key: s.id,
                    num: true,
                    label: s.name,
                    value: (r: SizeRow) => stock.data!.stock[r.slug]?.[s.id]?.[r.size] ?? 0,
                  })),
                ]}
              />
            </>
          );
        }}
      </WorkState>
    </>
  );
}
