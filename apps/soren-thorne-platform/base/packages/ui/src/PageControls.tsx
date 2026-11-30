import { useId, type ReactNode } from 'react';
import { Button, Input, Select } from './controls.tsx';
import { Dialog } from './Dialog.tsx';
export interface PageControlProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (n: number) => void;
  onPageSizeChange?: (n: number) => void;
  label?: string;
}
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  label = 'Pages',
}: PageControlProps) {
  const count = Math.max(1, Math.ceil(total / pageSize)),
    current = Math.max(1, Math.min(page, count));
  return (
    <nav className="kit-pagination" aria-label={label}>
      <span aria-live="polite">
        {total ? (current - 1) * pageSize + 1 : 0}–{Math.min(current * pageSize, total)} of {total}
      </span>
      <Button variant="outline" disabled={current <= 1} onClick={() => onPageChange(current - 1)}>
        Previous
      </Button>
      <span>
        Page {current} of {count}
      </span>
      <Button
        variant="outline"
        disabled={current >= count}
        onClick={() => onPageChange(current + 1)}
      >
        Next
      </Button>
      {onPageSizeChange && (
        <Select
          label="Rows per page"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[25, 50].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
      )}
    </nav>
  );
}
export interface FilterChip {
  id: string;
  label: string;
}
export function FilterBar({
  label,
  chips,
  onRemove,
  onClear,
  children,
}: {
  label: string;
  chips: FilterChip[];
  onRemove: (id: string) => void;
  onClear: () => void;
  children?: ReactNode;
}) {
  return (
    <section aria-label={label} className="kit-filter">
      <div>{children}</div>
      {chips.length > 0 && (
        <ul aria-label="Active filters">
          {chips.map((c) => (
            <li key={c.id}>
              <button type="button" aria-label={'Remove ' + c.label} onClick={() => onRemove(c.id)}>
                {c.label} ×
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={onClear}>
              Clear filters
            </button>
          </li>
        </ul>
      )}
    </section>
  );
}
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
  pending = false,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  pending?: boolean;
}) {
  return (
    <Dialog
      open={open}
      heading={title}
      closeLabel={cancelLabel}
      onClose={() => {
        if (!pending) onClose();
      }}
    >
      <div>{children}</div>
      <footer>
        <Button variant="outline" disabled={pending} onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button disabled={pending} aria-busy={pending} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </footer>
    </Dialog>
  );
}
export function DatePicker({
  label,
  value,
  onChange,
  min,
  max,
  error,
  required = false,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <Input
      type="date"
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      min={min}
      max={max}
      error={error}
      required={required}
      disabled={disabled}
    />
  );
}
export interface DateRange {
  from: string;
  to: string;
}
export function DateRangePicker({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: DateRange;
  onChange: (v: DateRange) => void;
  disabled?: boolean;
}) {
  const invalid = Boolean(value.from && value.to && value.from > value.to);
  return (
    <fieldset className="kit-dates" disabled={disabled}>
      <legend>{label}</legend>
      <DatePicker
        label="From"
        value={value.from}
        max={value.to || undefined}
        onChange={(from) => onChange({ ...value, from })}
      />
      <DatePicker
        label="Through"
        value={value.to}
        min={value.from || undefined}
        error={invalid ? 'End the range on or after the start.' : undefined}
        onChange={(to) => onChange({ ...value, to })}
      />
    </fieldset>
  );
}
export function Stepper({
  label,
  steps,
  current,
  onGoBack,
}: {
  label: string;
  steps: string[];
  current: number;
  onGoBack?: (index: number) => void;
}) {
  return (
    <nav aria-label={label}>
      <ol className="kit-steps">
        {steps.map((step, i) => (
          <li key={step} aria-current={i === current ? 'step' : undefined}>
            {i < current && onGoBack ? (
              <button type="button" onClick={() => onGoBack(i)}>
                {step}
              </button>
            ) : (
              <span>{step}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export type TimelineEntry = { id: string; title: ReactNode; detail?: ReactNode; at: string };
const timelineTime = (at: string) =>
  new Date(at).toLocaleString(undefined, {
    timeZone: 'America/New_York',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
export function Timeline({
  label,
  entries,
  empty = 'No activity yet.',
  formatTime = timelineTime,
}: {
  label: string;
  entries: TimelineEntry[];
  empty?: ReactNode;
  formatTime?: (at: string) => string;
}) {
  const heading = useId();
  return (
    <section aria-labelledby={heading}>
      <h3 id={heading}>{label}</h3>
      {entries.length ? (
        <ol className="kit-timeline">
          {entries.map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong>
              <time dateTime={item.at}>{formatTime(item.at)}</time>
              {item.detail && <div>{item.detail}</div>}
            </li>
          ))}
        </ol>
      ) : (
        <p>{empty}</p>
      )}
    </section>
  );
}
export function PrintPage({
  title,
  children,
  onPrint,
  printLabel = 'Print',
}: {
  title: string;
  children: ReactNode;
  onPrint?: () => void;
  printLabel?: string;
}) {
  return (
    <section aria-label={title} className="kit-print">
      <header>
        <h2>{title}</h2>
        <Button className="kit-no-print" onClick={onPrint ?? (() => window.print())}>
          {printLabel}
        </Button>
      </header>
      {children}
    </section>
  );
}

export function LoadingSkeleton({
  label,
  className = 'work-skeleton',
  count = 3,
  visibleLabel = true,
}: {
  label: string;
  className?: string;
  count?: number;
  visibleLabel?: boolean;
}) {
  return (
    <div className={className} aria-busy="true" role="status" aria-label={label}>
      {visibleLabel && <span>{label}</span>}
      {Array.from({ length: count }, (_, index) => (
        <i aria-hidden="true" key={index} />
      ))}
    </div>
  );
}
