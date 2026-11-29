import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
export type Choice = { value: string; label: string; detail?: string; disabled?: boolean };
export function Combobox({
  label,
  options,
  value,
  onChange,
  empty = 'No matches.',
  disabled = false,
}: {
  label: string;
  options: Choice[];
  value: string;
  onChange: (v: string) => void;
  empty?: string;
  disabled?: boolean;
}) {
  const uid = useId(),
    list = uid + '-list';
  const selected = options.find((o) => o.value === value);
  const [term, setTerm] = useState(''),
    [open, setOpen] = useState(false),
    [index, setIndex] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const results = options.filter((o) =>
    [o.label, o.detail].some((t) =>
      t?.toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()),
    ),
  );
  function close() {
    setOpen(false);
    setTerm('');
    setIndex(-1);
  }
  function choose(item: Choice) {
    if (item.disabled) return;
    onChange(item.value);
    close();
    input.current?.focus();
  }
  function move(step: number) {
    if (!results.some((o) => !o.disabled)) return;
    let i = index;
    do {
      i = (i + step + results.length) % results.length;
    } while (results[i].disabled);
    setIndex(i);
    requestAnimationFrame(() =>
      document.getElementById(list + '-' + i)?.scrollIntoView?.({ block: 'nearest' }),
    );
  }
  function key(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      move(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && open && results[index]) {
      e.preventDefault();
      choose(results[index]);
    } else if (e.key === 'Tab') close();
  }
  return (
    <div
      className="kit-choice"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <label htmlFor={uid}>{label}</label>
      <input
        id={uid}
        ref={input}
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={list}
        aria-autocomplete="list"
        aria-activedescendant={open && index >= 0 ? list + '-' + index : undefined}
        value={open ? term : (selected?.label ?? '')}
        disabled={disabled}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setTerm(e.target.value);
          setOpen(true);
          setIndex(-1);
        }}
        onKeyDown={key}
      />
      {open && (
        <>
          <ul id={list} role="listbox" aria-label={label}>
            {results.map((o, i) => (
              <li
                id={list + '-' + i}
                role="option"
                aria-selected={value === o.value}
                aria-disabled={o.disabled}
                data-active={index === i}
                key={o.value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
              >
                {o.label}
                {o.detail && <small>{o.detail}</small>}
              </li>
            ))}
          </ul>
          {!results.length && <p role="status">{empty}</p>}
        </>
      )}
    </div>
  );
}
export function Popover({ label, children }: { label: string; children: ReactNode }) {
  const id = useId(),
    root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return (
    <div
      ref={root}
      className="kit-popover"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && (
        <div id={id} role="region" aria-label={label}>
          {children}
        </div>
      )}
    </div>
  );
}
export function Menu({
  label,
  items,
}: {
  label: string;
  items: { label: string; onSelect: () => void; disabled?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    button = useRef<HTMLButtonElement>(null),
    id = useId();
  useEffect(() => {
    if (open)
      root.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
  }, [open]);
  function close() {
    setOpen(false);
    button.current?.focus();
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    const choices = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [],
    );
    if (!choices.length) return;
    const index = choices.indexOf(document.activeElement as HTMLButtonElement);
    const to =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? choices.length - 1
          : e.key === 'ArrowDown'
            ? (index + 1) % choices.length
            : e.key === 'ArrowUp'
              ? (index + choices.length - 1) % choices.length
              : undefined;
    if (to !== undefined) {
      e.preventDefault();
      choices[to].focus();
    }
  }
  return (
    <div
      className="kit-popover"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
          }
        }}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} onKeyDown={key}>
          {items.map((i) => (
            <button
              role="menuitem"
              type="button"
              tabIndex={-1}
              key={i.label}
              disabled={i.disabled}
              onClick={() => {
                close();
                i.onSelect();
              }}
            >
              {i.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [visible, setVisible] = useState(false),
    id = useId();
  return (
    <span
      className="kit-tooltip"
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setVisible(false);
      }}
    >
      <span tabIndex={0} aria-describedby={visible ? id : undefined}>
        {children}
      </span>
      {visible && (
        <span id={id} role="tooltip">
          {label}
        </span>
      )}
    </span>
  );
}
