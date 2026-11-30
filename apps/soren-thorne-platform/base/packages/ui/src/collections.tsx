import { useEffect, useRef, useState, type ReactNode, type ComponentProps } from 'react';
import { IconButton } from './controls.tsx';

export function ProductGrid({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section className="product-grid" aria-label={label}>
      {children}
    </section>
  );
}
export function Rail({
  heading,
  previous,
  next,
  link,
  children,
}: {
  heading: string;
  previous: string;
  next: string;
  link?: ReactNode;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ first: true, last: false });
  useEffect(() => {
    const el = track.current!;
    const update = () =>
      setBounds({
        first: el.scrollLeft <= 1,
        last: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
      });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [children]);
  const move = (direction: number) => {
    const el = track.current!;
    el.scrollBy({ left: direction * el.clientWidth, behavior: 'smooth' });
  };
  return (
    <section aria-label={heading}>
      <div className="rail-head">
        <div className="left">
          <h2 className="h-section">{heading}</h2>
          {link}
        </div>
        <div className="rail-arrows">
          <IconButton
            name="arrowLeft"
            label={previous}
            disabled={bounds.first}
            onClick={() => move(-1)}
          />
          <IconButton
            name="arrowRight"
            label={next}
            disabled={bounds.last}
            onClick={() => move(1)}
          />
        </div>
      </div>
      <div className="rail" ref={track}>
        {children}
      </div>
    </section>
  );
}
export function Table({
  caption,
  density,
  children,
  ...props
}: ComponentProps<'table'> & { caption: string; density?: 'compact' }) {
  return (
    <table {...props} data-density={density}>
      <caption>{caption}</caption>
      {children}
    </table>
  );
}
export function Price({ amount, locale = 'en-US' }: { amount: number; locale?: string }) {
  return (
    <span>
      {new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      }).format(amount)}
    </span>
  );
}
