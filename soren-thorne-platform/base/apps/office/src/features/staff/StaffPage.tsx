import { useWorkParams } from '../work/work-params.ts';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataTable, type DataColumn } from '@st/ui';
import { Button, Select } from '@st/ui';
import type { OfficeStaff } from '@st/shared/contracts/office';
import type { StaffProfile } from '@st/shared/contracts/session';
import { routes } from '../../routes.ts';
import { PageHeader } from '../catalog/records.tsx';
import {
  OperationsState,
  roleLabel,
  shopName,
  useOperationsRead,
} from '../reports/operations-ui.tsx';

export function StaffPage() {
  const { params: search, update, view, onViewChange } = useWorkParams('staff-directory.');
  const selectedShop = search.get('shop') ?? '';
  const selectedRole = search.get('role') ?? '';
  const query = useOperationsRead<OfficeStaff>('staff', 'Could not load the staff directory.');
  const data = query.data;

  function filter(key: string, value: string) {
    update({ [key]: value });
  }

  const columns = useMemo<DataColumn<StaffProfile>[]>(
    () => [
      {
        key: 'name',
        value: (r) => r.name,
        label: 'Name',
        render: (row) => (
          <Link
            className="link-under"
            to={routes.url('staffMember', { id: row.email })}
            state={{ staffSearch: search.toString() }}
          >
            {row.name}
          </Link>
        ),
      },
      { key: 'email', value: (r) => r.email, label: 'Email' },
      {
        key: 'shop',
        label: 'Shop',
        value: (member) =>
          member.shopId ? shopName(data?.shops ?? [], member.shopId) : 'Head office',
      },
      { key: 'role', label: 'Role', value: (member) => roleLabel(member.role) },
    ],
    [data, search],
  );

  const roles = [...new Set(data?.rows.map((member) => member.role))].sort();
  const rows =
    data?.rows.filter(
      (member) =>
        (!selectedShop || (member.shopId ?? 'head-office') === selectedShop) &&
        (!selectedRole || member.role === selectedRole),
    ) ?? [];
  const shops =
    data?.shops.filter((shop) => data.rows.some((member) => member.shopId === shop.id)) ?? [];

  return (
    <>
      <PageHeader title="Staff" />
      <OperationsState query={query} loading="Loading staff…" />
      {data && (
        <DataTable
          label="Staff directory"
          firstColumnHeading
          empty={
            <>
              <p>No staff match these filters.</p>
              <Button variant="outline" onClick={() => update({ shop: '', role: '' })}>
                Clear filters
              </Button>
            </>
          }
          noMatches="No records match that filter."
          clearLabel="Clear filter"
          view={view}
          onViewChange={onViewChange}
          searchLabel="Filter staff directory"
          columns={columns}
          rows={rows}
          getKey={(r) => r.email}
          hideLabel
          filters={
            <div className="kit-table-filters">
              <Select
                label="Shop"
                value={selectedShop}
                onChange={(event) => filter('shop', event.currentTarget.value)}
              >
                <option value="">All shops and head office</option>
                {shops.map((shop) => (
                  <option value={shop.id} key={shop.id}>
                    {shop.name}
                  </option>
                ))}
                <option value="head-office">Head office</option>
              </Select>
              <Select
                label="Role"
                value={selectedRole}
                onChange={(event) => filter('role', event.currentTarget.value)}
              >
                <option value="">All roles</option>
                {roles.map((role) => (
                  <option value={role} key={role}>
                    {roleLabel(role)}
                  </option>
                ))}
              </Select>
            </div>
          }
        />
      )}
    </>
  );
}
