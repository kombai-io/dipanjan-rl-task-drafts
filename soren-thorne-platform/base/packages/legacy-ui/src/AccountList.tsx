import { type ReactNode } from 'react';

type PagingLabels = {
  navigation: string;
  pageSize: string;
  previous: string;
  next: string;
  range(first: number, last: number, total: number): string;
};

type PagerProps = {
  page: number;
  pageSize: number;
  total: number;
  rowCount: number;
  labels: PagingLabels;
  pageSizes?: readonly number[];
  onPage(page: number): void;
  onPageSize(size: number): void;
};

export function LegacyPager({
  page,
  pageSize,
  total,
  rowCount,
  labels,
  pageSizes = [25, 50],
  onPage,
  onPageSize,
}: PagerProps) {
  const before = (page - 1) * pageSize;
  return (
    <nav className="old-pager" aria-label={labels.navigation}>
      <label>
        <span>{labels.pageSize}</span>
        <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
          {pageSizes.map((size) => (
            <option value={size} key={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <p role="status">
        {labels.range(rowCount ? before + 1 : 0, rowCount ? before + rowCount : 0, total)}
      </p>
      <div className="old-pager-buttons">
        <button
          className="btn-outline"
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          {labels.previous}
        </button>
        <button
          className="btn-outline"
          type="button"
          disabled={before + pageSize >= total}
          onClick={() => onPage(page + 1)}
        >
          {labels.next}
        </button>
      </div>
    </nav>
  );
}

export type LegacyDataEntry = {
  key: string;
  main: ReactNode;
  secondary?: ReactNode;
  end?: ReactNode;
  actions?: ReactNode;
};

export function LegacyDataList({
  label,
  entries,
  empty,
  busy,
}: {
  label: string;
  entries: LegacyDataEntry[];
  empty?: ReactNode;
  busy?: boolean;
}) {
  if (!entries.length) return <div aria-live="polite">{empty}</div>;
  return (
    <ul className="old-data-list" aria-label={label} aria-busy={busy}>
      {entries.map((entry) => (
        <li key={entry.key}>
          <div className="old-data-content">
            <div>{entry.main}</div>
            {entry.secondary && <div className="old-data-secondary">{entry.secondary}</div>}
          </div>
          {(entry.end || entry.actions) && (
            <div className="old-data-end">
              {entry.end}
              {entry.actions && <div className="old-data-actions">{entry.actions}</div>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export type LegacyTab = {
  key: string;
  href: string;
  label: string;
  current: boolean;
  count?: number;
};

export function LegacyTabs({
  label,
  links,
  onNavigate,
}: {
  label: string;
  links: LegacyTab[];
  onNavigate?: (href: string) => void;
}) {
  return (
    <nav className="old-tabs" aria-label={label}>
      <ul>
        {links.map((tab) => (
          <li key={tab.key}>
            <a
              href={tab.href}
              aria-current={tab.current ? 'page' : undefined}
              onClick={(event) => {
                if (
                  !onNavigate ||
                  event.button !== 0 ||
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                onNavigate(tab.href);
              }}
            >
              {tab.label}
              {tab.count !== undefined && <span className="old-tab-count">{tab.count}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export type LegacyDateItem = { key: string; label: string; value: ReactNode; dateTime?: string };

export function LegacyDateRow({ entries }: { entries: LegacyDateItem[] }) {
  return (
    <dl className="old-date-row">
      {entries.map((entry) => (
        <div key={entry.key}>
          <dt>{entry.label}</dt>
          <dd>
            {entry.dateTime ? <time dateTime={entry.dateTime}>{entry.value}</time> : entry.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
