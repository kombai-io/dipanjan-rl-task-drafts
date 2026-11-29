import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const mode = process.argv[2];
function unique(values: string[], label: string) {
  if (new Set(values).size !== values.length) throw new Error('Duplicate ' + label);
}
function requireThat(value: boolean, message: string) {
  if (!value) throw new Error(message);
}
const pieces: { slug: string; sizes: string[] }[] = ['products', 'autumn-products'].flatMap(
  (name) => read('server/db/seed/' + name + '.json'),
);
const shops: { id: string; status: string }[] = read('shop-system/seed/shops.json');
const slugs = new Set(pieces.map((p) => p.slug));
const shopIds = new Set(shops.map((shop) => shop.id));
if (mode === 'catalog-order') {
  const order: string[] = read('server/db/seed/catalog-order.json');
  unique(
    pieces.map((p) => p.slug),
    'catalog slug',
  );
  unique(order, 'merchandising position');
  requireThat(
    order.length === slugs.size && order.every((id) => slugs.has(id)),
    'Buying order must cover the catalog',
  );
  for (const p of pieces) {
    unique(p.sizes, p.slug + ' size');
    requireThat(p.sizes.length > 0, p.slug + ' has no sizes');
  }
} else if (mode === 'references') {
  const collections: Record<string, string[]> = read('server/db/seed/collections.json');
  for (const [name, ids] of Object.entries(collections)) {
    unique(ids, name + ' entry');
    for (const id of ids) requireThat(slugs.has(id), name + ' contains unknown piece ' + id);
  }
  for (const event of read('server/db/seed/events.json'))
    requireThat(
      event.shopId === null || shopIds.has(event.shopId),
      'Unknown event shop ' + event.shopId,
    );
  for (const member of read('server/db/seed/staff.json'))
    requireThat(
      member.shopId === null || shopIds.has(member.shopId),
      'Unknown staff shop ' + member.shopId,
    );
  for (const saved of read('server/db/seed/saved-pieces.json'))
    requireThat(slugs.has(saved.slug), 'Unknown saved piece ' + saved.slug);
} else if (mode === 'workspace-commands') {
  for (const name of read('package.json').workspaces) {
    const pkg = read(name + '/package.json');
    for (const script of ['test', 'build', 'typecheck'])
      requireThat(
        typeof pkg.scripts?.[script] === 'string' && pkg.scripts[script].trim().length > 0,
        name + ' missing ' + script,
      );
    for (const dep of Object.keys(pkg.dependencies ?? {}).filter((d) => d.startsWith('@st/'))) {
      requireThat(
        read('package.json').workspaces.some((w: string) => read(w + '/package.json').name === dep),
        name + ' unknown workspace ' + dep,
      );
    }
  }
} else throw new Error('Unknown inventory audit ' + mode);
console.log(mode + ' passed');
