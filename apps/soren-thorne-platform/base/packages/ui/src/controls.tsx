import { useId, type ComponentProps, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon.tsx';

export function Button({
  variant = 'solid',
  type = 'button',
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: 'solid' | 'outline' }) {
  return (
    <button
      type={type}
      className={[variant === 'solid' ? 'btn' : 'btn-outline', className].join(' ').trim()}
      {...props}
    />
  );
}
export function IconButton({
  name,
  label,
  ...props
}: Omit<ComponentProps<'button'>, 'children'> & { name: IconName; label: string }) {
  return (
    <button type="button" aria-label={label} {...props}>
      <Icon name={name} />
    </button>
  );
}
export function Link({
  children,
  arrow = false,
  className = '',
  ...props
}: ComponentProps<'a'> & { arrow?: boolean }) {
  return (
    <a className={[arrow ? 'link-arrow' : 'link-under', className].join(' ').trim()} {...props}>
      {children}
      {arrow && <Icon name="arrowRight" size={14} />}
    </a>
  );
}
export function Accordion({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  return (
    <details className="acc">
      <summary>
        {heading}
        <Icon name="chevronDown" size={14} />
      </summary>
      <div className="acc-body">{children}</div>
    </details>
  );
}
export function SizePicker({
  label,
  sizes,
  quantities,
  selected,
  onChange,
}: {
  label: string;
  sizes: string[];
  quantities: Record<string, number>;
  selected?: string;
  onChange(size: string): void;
}) {
  const name = useId();
  return (
    <fieldset className="size-picker">
      <legend className="micro">{label}</legend>
      {sizes.map((size) => (
        <label key={size} data-sold={!quantities[size]}>
          <input
            type="radio"
            name={name}
            value={size}
            checked={selected === size}
            onChange={() => onChange(size)}
          />
          <span>{size}</span>
        </label>
      ))}
    </fieldset>
  );
}
export function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p role="alert" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}
export function Input({
  label,
  error,
  id: supplied,
  ...props
}: ComponentProps<'input'> & { label: string; error?: string }) {
  const generated = useId();
  const id = supplied ?? generated;
  return (
    <Field id={id} label={label} error={error}>
      <input
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : props['aria-describedby']}
      />
    </Field>
  );
}
export function Select({
  label,
  error,
  id: supplied,
  ...props
}: ComponentProps<'select'> & { label: string; error?: string }) {
  const generated = useId();
  const id = supplied ?? generated;
  return (
    <Field id={id} label={label} error={error}>
      <select
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : props['aria-describedby']}
      />
    </Field>
  );
}
export function Checkbox({
  label,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return (
    <label className="check-field">
      <input type="checkbox" {...props} />
      {label}
    </label>
  );
}

export function Textarea({
  label,
  error,
  id: supplied,
  ...props
}: ComponentProps<'textarea'> & { label: string; error?: string }) {
  const generated = useId();
  const id = supplied ?? generated;
  return (
    <Field id={id} label={label} error={error}>
      <textarea
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : props['aria-describedby']}
      />
    </Field>
  );
}
