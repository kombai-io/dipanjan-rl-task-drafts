import { useEffect, useRef } from 'react';

/** Brings a panel that opens above a list into view and moves focus to it. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.scrollIntoView?.({ block: 'start' });
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}
