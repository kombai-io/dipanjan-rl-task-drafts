import { useId, type ReactNode } from 'react';
import { Dialog, type DialogProps } from '@st/ui';

export function OldCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="old-card">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
export function Modal(props: DialogProps) {
  return <Dialog {...props} />;
}
export function FormRow({
  label,
  children,
}: {
  label: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="old-form-row">
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}
export function InfoBox({ children }: { children: ReactNode }) {
  return <aside className="old-info-box">{children}</aside>;
}
export function StoreBanner({ name, address }: { name: string; address: string }) {
  return (
    <aside className="old-store-banner">
      <strong>{name}</strong>
      <p>{address}</p>
    </aside>
  );
}

export { StoreSwitcher } from './StoreSwitcher.tsx';

export { LegacyPager, LegacyDataList, LegacyTabs, LegacyDateRow } from './AccountList.tsx';
export type { LegacyDataEntry, LegacyTab, LegacyDateItem } from './AccountList.tsx';
