import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconButton } from './controls.tsx';

export type DialogProps = {
  open: boolean;
  onClose(): void;
  heading: string;
  closeLabel: string;
  children: ReactNode;
};
export function Dialog({
  open,
  onClose,
  heading,
  closeLabel,
  children,
  variant = 'dialog',
  className = '',
}: DialogProps & { variant?: 'dialog' | 'drawer' | 'sheet'; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  useEffect(() => {
    const el = ref.current!;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    return () => {
      if (el.open) el.close();
    };
  }, [open]);
  return (
    <dialog
      className={['overlay', variant, className].join(' ').trim()}
      ref={ref}
      aria-labelledby={headingId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const box = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          )
            onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header>
        <h2 id={headingId}>{heading}</h2>
        <IconButton name="close" label={closeLabel} onClick={onClose} />
      </header>
      {children}
    </dialog>
  );
}
export function Drawer(props: DialogProps) {
  return <Dialog {...props} variant="drawer" />;
}
export function Sheet(props: DialogProps & { className?: string }) {
  return <Dialog {...props} variant="sheet" />;
}
