import type { ReactNode } from 'react';
import {
  Boxes,
  CalendarDays,
  CalendarRange,
  ChartColumn,
  CircleAlert,
  ClipboardCheck,
  ClipboardList,
  Contact,
  FileText,
  Gift,
  LayoutDashboard,
  ListTodo,
  Mail,
  Newspaper,
  PackageOpen,
  PhoneCall,
  Scissors,
  Send,
  Settings,
  Shirt,
  Sunset,
  Tag,
  Undo2,
  Users,
} from 'lucide-react';

const navIcons = {
  today: ListTodo,
  rail: Shirt,
  picklist: ClipboardList,
  day: Sunset,
  stock: Boxes,
  deliveries: PackageOpen,
  counts: ClipboardCheck,
  customers: Users,
  requests: PhoneCall,
  returns: Undo2,
  giftCards: Gift,
  hems: Scissors,
  issues: CircleAlert,
  events: CalendarDays,
  catalog: Tag,
  content: FileText,
  reports: ChartColumn,
  preview: Mail,
  sendLog: Send,
  newsletter: Newspaper,
  staff: Contact,
  rota: CalendarRange,
  system: Settings,
  overview: LayoutDashboard,
} as const;

export type NavIconName = keyof typeof navIcons;

/** The icon beside a sidebar link. Decorative: the link's text names it. */
export function NavIcon({ name }: { name: NavIconName }) {
  const Shape = navIcons[name];
  return <Shape aria-hidden="true" focusable="false" strokeWidth={1.75} />;
}

/** The frame for the staff apps: a top bar, an optional sidebar and the page. */
export function StaffShell({
  title,
  account,
  nav,
  children,
  mainClassName = '',
}: {
  title: string;
  account?: ReactNode;
  nav?: ReactNode;
  children: ReactNode;
  mainClassName?: string;
}) {
  return (
    <div className="shell" data-sidebar={nav ? 'true' : 'false'}>
      <header className="staff-header shell-top">
        <div className="shell-brand">
          <strong>Søren &amp; Thorne</strong>
          <span className="micro">{title}</span>
        </div>
        {account && <div className="shell-account">{account}</div>}
      </header>
      {nav && <div className="shell-side">{nav}</div>}
      <main className={['staff-main', mainClassName].join(' ').trim()}>{children}</main>
    </div>
  );
}

/** A labelled group of links in the sidebar. */
export function NavGroup({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="shell-group">
      {label && <p className="shell-group-label micro">{label}</p>}
      {children}
    </div>
  );
}
