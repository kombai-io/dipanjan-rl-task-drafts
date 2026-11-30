import { brands } from '@st/shared/labels';
import { catalogSlug } from '@st/shared/contracts/catalog';
import {
  directoryQuery,
  type BrandEntry,
  type DirectoryPage,
} from '@st/shared/contracts/directory';
import { listProducts, listBrands, listRevised } from '../../office/catalog-records.ts';
import type { Database } from '../index.ts';

export async function brandDirectory(db: Database, input: unknown): Promise<DirectoryPage> {
  const query = directoryQuery.parse(input);
  const pieces = await listProducts(db);
  const records = await listRevised(db, 'brand', await listBrands(db, pieces), (row) => row.id);
  const profiles = new Map(records.map((row) => [row.id, row.record]));
  const categories = new Map<string, Set<string>>();
  for (const piece of pieces) {
    const id = catalogSlug(piece.brand);
    const group = categories.get(id) ?? new Set<string>();
    group.add(piece.category);
    categories.set(id, group);
  }
  const rows: BrandEntry[] = brands
    .map((label) => {
      const id = catalogSlug(label.name),
        profile = profiles.get(id);
      return {
        ...label,
        id,
        name: profile?.name ?? label.name,
        city: profile?.city ?? label.city,
        country: profile?.country ?? label.country,
        online: profile?.online ?? label.online,
        categories: [...(categories.get(id) ?? [])].sort(),
        note: profile?.note ?? '',
        spanishNote: profile?.spanishNote ?? '',
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
  const matches = rows.filter(
    (row) =>
      (!query.country || row.country === query.country) &&
      (!query.category || row.categories.includes(query.category)),
  );
  const page = Math.min(query.page, Math.max(1, Math.ceil(matches.length / query.pageSize)));
  return {
    rows: matches.slice((page - 1) * query.pageSize, page * query.pageSize),
    total: matches.length,
    unfilteredTotal: rows.length,
    page,
    pageSize: query.pageSize,
    countries: [...new Set(rows.map((row) => row.country))].sort(),
    categories: [...new Set(rows.flatMap((row) => row.categories))].sort(),
  };
}
