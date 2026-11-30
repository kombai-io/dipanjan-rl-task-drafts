import type { ReactNode } from 'react';
import { routes } from '../../routes.ts';
import { PageHeader, Tabs } from '../catalog/records.tsx';

export function MessagesHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <PageHeader
      title={title}
      actions={actions}
      tabs={
        <Tabs
          label="Messages"
          links={[
            { to: routes.url('sendLog'), label: 'Send log' },
            { to: routes.url('suppressions'), label: 'Suppressed addresses' },
          ]}
        />
      }
    />
  );
}
