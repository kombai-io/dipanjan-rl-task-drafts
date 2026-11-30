import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../apps/web/src/i18n/', import.meta.url);
const json = (url) => JSON.parse(readFileSync(url, 'utf8'));

function localeEntries(locale) {
  const dir = new URL(locale + '/', root);
  const entries = new Map();
  function visit(key, value) {
    if (typeof value === 'string' && value.trim()) {
      entries.set(key, value);
      return;
    }
    if (!value || typeof value !== 'object' || Array.isArray(value) || !Object.keys(value).length) {
      throw new Error('Missing translation: ' + locale + '/' + key);
    }
    for (const [part, child] of Object.entries(value)) visit(key + '.' + part, child);
  }
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.json'))) {
    visit(name.slice(0, -5), json(new URL(name, dir)));
  }
  return entries;
}

function interpolations(value) {
  return [...value.matchAll(/{{\s*([^{}]+?)\s*}}/g)]
    .map((match) => match[1])
    .sort()
    .join(',');
}

const en = localeEntries('en');
const es = localeEntries('es');
const errors = [];
for (const key of new Set([...en.keys(), ...es.keys()])) {
  if (!en.has(key) || !es.has(key))
    errors.push('Missing ' + (en.has(key) ? 'Spanish' : 'English') + ' key ' + key);
  else if (interpolations(en.get(key)) !== interpolations(es.get(key)))
    errors.push('Interpolation mismatch at ' + key);
}

// A new piece must carry translated copy even when neither dictionary has its slug yet.
const catalog = ['products', 'autumn-products'].flatMap((file) =>
  json(new URL('../server/db/seed/' + file + '.json', import.meta.url)),
);
for (const product of catalog) {
  const fields = ['name', 'color', 'description', 'materials', 'care', 'origin'].map((key) => [
    key,
    product[key],
  ]);
  fields.push(...product.details.map((value, index) => ['details.' + index, value]));
  for (const [field, value] of fields) {
    const key = 'merchandise.pieces.' + product.slug + '.' + field;
    if (en.get(key) !== value) errors.push('English catalog copy differs at ' + key);
    if (!es.has(key)) errors.push('Missing Spanish catalog copy at ' + key);
  }
}
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(
    en.size + ' keys in both locales, including ' + catalog.length + ' complete product records',
  );
}
