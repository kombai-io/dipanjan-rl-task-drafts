// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  DataTable,
  initialTableView,
  readTableView,
  writeTableView,
  Pagination,
  FilterBar,
  DateRangePicker,
  Stepper,
  Timeline,
  Calendar,
  weekDays,
  BarChart,
  LineChart,
  FileDrop,
  parseCsv,
  encodeCsv,
  ConfirmDialog,
  PrintPage,
  Combobox,
  Menu,
  Popover,
  Tooltip,
} from './index.ts';
afterEach(cleanup);
it('round trips table state while preserving the page clock', () => {
  const values = {
    ...initialTableView,
    q: 'coat',
    page: 2,
    pageSize: 50,
    desc: true,
    sort: 'brand',
    hidden: ['date'],
    compact: true,
  };
  const params = new URLSearchParams('asOf=2026-11-20');
  const written = writeTableView(params, 'list.', values);
  expect(readTableView(written, 'list.')).toEqual(values);
  expect(written.get('asOf')).toBe('2026-11-20');
});
it('filters and sorts records and permits selection in the same view', () => {
  const select = vi.fn();
  render(
    <DataTable
      label="Receipts"
      columns={[{ key: 'item', label: 'Item', value: (r) => r }]}
      rows={['Tie', 'Coat']}
      getKey={(r) => r}
      empty="No receipts"
      onSelectionChange={select}
      selection={[]}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Item' }));
  expect(screen.getAllByRole('row')[1].textContent).toContain('Coat');
  fireEvent.click(screen.getAllByRole('checkbox').at(-1)!);
  expect(select).toHaveBeenCalledWith(new Set(['Tie']));
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Coat' } });
  expect(screen.queryByText('Tie')).toBeNull();
});
it('moves between result pages and removes a named chip', () => {
  const next = vi.fn(),
    remove = vi.fn();
  render(
    <>
      <Pagination total={72} page={1} pageSize={25} onPageChange={next} />
      <FilterBar
        label="Status"
        chips={[{ id: 'held', label: 'Held' }]}
        onRemove={remove}
        onClear={vi.fn()}
      />
    </>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(next).toHaveBeenCalledWith(2);
  fireEvent.click(screen.getByRole('button', { name: 'Remove Held' }));
  expect(remove).toHaveBeenCalledWith('held');
});
it('navigates available combobox choices by keyboard and runs menu actions', () => {
  const choose = vi.fn(),
    action = vi.fn();
  render(
    <>
      <Combobox
        label="Brand"
        options={[
          { value: 'old', label: 'Old', disabled: true },
          { value: 'one', label: 'One' },
        ]}
        value=""
        onChange={choose}
      />
      <Menu label="Actions" items={[{ label: 'Print', onSelect: action }]} />
    </>,
  );
  const input = screen.getByRole('combobox');
  fireEvent.focus(input);
  fireEvent.keyDown(input, { key: 'ArrowDown' });
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(choose).toHaveBeenCalledWith('one');
  fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Print' }));
  expect(action).toHaveBeenCalledOnce();
});
it('opens a popover and exposes a tooltip with focus', () => {
  render(
    <>
      <Popover label="Notes">
        <p>Opening shift</p>
      </Popover>
      <Tooltip label="Local shop time">
        <button>Zone</button>
      </Tooltip>
    </>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Notes' }));
  expect(screen.getByText('Opening shift')).toBeTruthy();
  fireEvent.focus(screen.getByText('Zone'));
  expect(screen.getByRole('tooltip').textContent).toBe('Local shop time');
});
it('date range across a DST week', () => {
  const set = vi.fn();
  render(
    <>
      <DateRangePicker
        label="Period"
        value={{ from: '2026-11-01', to: '2026-10-01' }}
        onChange={set}
      />
      <Calendar
        label="Rota"
        week="2026-11-01"
        entries={[{ id: '1', date: '2026-11-01', label: 'Evening shift' }]}
        onWeekChange={set}
      />
    </>,
  );
  expect(screen.getByRole('alert').textContent).toMatch(/after/);
  fireEvent.change(screen.getByLabelText('Through'), { target: { value: '2026-11-04' } });
  expect(set).toHaveBeenCalledWith({ from: '2026-11-01', to: '2026-11-04' });
  expect(weekDays('2026-11-01')[0]).toBe('2026-10-26');
  fireEvent.click(screen.getByRole('button', { name: 'Next week' }));
  expect(set).toHaveBeenCalledWith('2026-11-02');
  expect(screen.getByText('Evening shift')).toBeTruthy();
});
it('retains quoted fields and reports malformed CSV before import', () => {
  const rows = [
    ['piece', 'note'],
    ['coat', 'one, two'],
    ['belt', 'a "quote"\nand a line'],
  ];
  expect(parseCsv(encodeCsv(rows), rows[0])).toMatchObject({ rows: rows.slice(1), errors: [] });
  expect(parseCsv('piece,note\n"open', rows[0]).errors.length).toBeGreaterThan(0);
  render(<FileDrop label="Prices" headers={rows[0]} onImport={vi.fn()} />);
  expect(document.querySelector('input[type=file]')).toBeTruthy();
});
it('names the current return step, its history, and the print control', () => {
  const back = vi.fn(),
    print = vi.fn();
  render(
    <>
      <Stepper
        label="Return"
        steps={['Find receipt', 'Grade piece', 'Confirm']}
        current={1}
        onGoBack={back}
      />
      <Timeline
        label="Activity"
        entries={[{ id: 'a', at: '2026-10-30T13:00:00Z', title: 'Approved' }]}
      />
      <PrintPage title="Insert" onPrint={print}>
        Gift card
      </PrintPage>
    </>,
  );
  expect(screen.getByText('Grade piece').closest('li')?.getAttribute('aria-current')).toBe('step');
  fireEvent.click(screen.getByRole('button', { name: 'Find receipt' }));
  expect(back).toHaveBeenCalledWith(0);
  expect(screen.getByText('Approved')).toBeTruthy();
  fireEvent.click(screen.getByText('Print'));
  expect(print).toHaveBeenCalledOnce();
});
it('names the two SVG charts and discloses their underlying values', () => {
  const values = [
    { label: 'Last week', value: -5 },
    { label: 'This week', value: 9 },
  ];
  render(
    <>
      <BarChart label="Margin" points={values} />
      <LineChart label="Sales" points={values} />
    </>,
  );
  expect(screen.getAllByRole('img')).toHaveLength(2);
  expect(screen.getAllByText('View figures')).toHaveLength(2);
  expect(screen.getAllByRole('cell', { hidden: true }).map((el) => el.textContent)).toContain('-5');
});
it('requires a separate confirmation action and disables it during submission', () => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
    },
  });
  const confirm = vi.fn();
  const props = {
    open: true,
    title: 'Receive pieces?',
    confirmLabel: 'Post receipt',
    cancelLabel: 'Go back',
    onConfirm: confirm,
    onClose: vi.fn(),
  };
  const screenState = render(<ConfirmDialog {...props}>12 pieces</ConfirmDialog>);
  fireEvent.click(screen.getByRole('button', { name: 'Post receipt' }));
  expect(confirm).toHaveBeenCalledOnce();
  screenState.rerender(
    <ConfirmDialog {...props} pending>
      12 pieces
    </ConfirmDialog>,
  );
  expect((screen.getByText('Post receipt') as HTMLButtonElement).disabled).toBe(true);
});
it('lines up figures, slots filters before Table options and leaves a short list plain', () => {
  const rows = [
    { item: 'Coat', qty: 2 },
    { item: 'Tie', qty: 11 },
  ];
  const columns = [
    { key: 'item', label: 'Item', value: (r: (typeof rows)[number]) => r.item },
    { key: 'qty', label: 'Quantity', value: (r: (typeof rows)[number]) => r.qty, num: true },
  ];
  const { rerender } = render(
    <DataTable
      label="Receipts"
      hideLabel
      columns={columns}
      rows={rows}
      getKey={(r) => r.item}
      empty="No receipts"
      filters={<button type="button">Open only</button>}
      footer={
        <tr>
          <th scope="row">Total</th>
          <td className="num">13</td>
        </tr>
      }
    />,
  );
  expect(screen.getByRole('heading', { name: 'Receipts' }).className).toBe('sr-only');
  expect(screen.getByRole('columnheader', { name: 'Quantity' }).className).toBe('num');
  expect(screen.getAllByRole('cell')[1].className).toBe('num');
  expect(screen.getByRole('rowheader', { name: 'Total' })).toBeTruthy();
  const tools = screen.getByRole('searchbox').closest('.kit-table-tools')!;
  expect([...tools.querySelectorAll('button')].map((b) => b.textContent)).toEqual([
    'Open only',
    'Table options',
  ]);
  rerender(
    <DataTable
      label="Receipts"
      columns={columns}
      rows={rows}
      getKey={(r) => r.item}
      empty="No receipts"
      toolsFrom={10}
    />,
  );
  expect(screen.queryByRole('searchbox')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Table options' })).toBeNull();
});
it('draws a long comparison as rows under each group, largest first', () => {
  render(
    <BarChart
      label="Sell-through"
      orientation="horizontal"
      format={(v) => v + '%'}
      points={[
        { group: 'North', label: 'Knitwear', value: 40 },
        { group: 'North', label: 'Coats', value: 75 },
        { group: 'South', label: 'Coats', value: 10 },
      ]}
    />,
  );
  const north = screen.getByRole('region', { name: 'North' });
  expect([...north.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
    'Coats75%',
    'Knitwear40%',
  ]);
  expect(screen.getByRole('region', { name: 'South' }).textContent).toContain('10%');
  expect(screen.queryByRole('img')).toBeNull();
});
it('labels a bar chart’s bars and writes timeline times the app’s way', () => {
  render(
    <>
      <BarChart label="Lines" points={[{ label: 'Red', value: 3 }]} />
      <Timeline
        label="Receipts"
        entries={[{ id: '1', title: 'Delivered', at: '2027-01-04T15:00:00Z' }]}
        formatTime={() => 'Mon 4 Jan, 10am'}
      />
    </>,
  );
  const chart = screen.getByRole('img');
  expect(chart.textContent).toContain('Red');
  expect(chart.querySelector('.kit-value')?.textContent).toBe('3');
  expect(screen.getByText('Mon 4 Jan, 10am')).toBeTruthy();
});
