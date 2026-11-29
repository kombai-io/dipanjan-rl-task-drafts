import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { catalogSlug } from '@st/shared/contracts/catalog';
import type { Product } from '@st/shared/contracts/catalog';
import { eq } from 'drizzle-orm';
import { serverRoot, type Database } from '../db/index.ts';
import { helpTopics } from '../db/queries/catalog.ts';
import { listEvents, listPosts, listRevised } from '../office/catalog-records.ts';
import { searchSections } from '../db/schema.ts';

type Entry = { slug: string; title: string; text: string };
export type SectionIndex = Record<
  'en' | 'es',
  { help: Entry[]; journal: Entry[]; events?: Entry[] }
>;

export function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .replaceAll('ø', 'o')
    .replaceAll('æ', 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

// One insertion, deletion, substitution, or adjacent transposition within a word.
function oneEdit(asked: string, term: string) {
  if (Math.abs(asked.length - term.length) > 1) return false;
  const [short, long] = asked.length <= term.length ? [asked, term] : [term, asked];
  let i = 0;
  while (i < short.length && short[i] === long[i]) i++;
  if (short.length !== long.length) return short.slice(i) === long.slice(i + 1);
  return (
    short.slice(i + 1) === long.slice(i + 1) ||
    (short[i] === long[i + 1] &&
      short[i + 1] === long[i] &&
      short.slice(i + 2) === long.slice(i + 2))
  );
}

function ranked(entries: Entry[], words: string[]) {
  if (!words.length) return [];
  const matches = entries.flatMap((entry) => {
    const title = normalizeSearch(entry.title);
    let score = 0;
    const terms = entry.text.split(/[^\p{L}\p{N}]+/u);
    for (const word of words) {
      if (title.includes(word)) score += 4;
      else if (entry.text.includes(word)) score += 2;
      else if (word.length >= 4 && terms.some((term) => oneEdit(word, term))) score += 1;
      else return [];
    }
    return [{ entry, score }];
  });
  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ entry: { title, slug } }) => ({ title, slug }));
}

function eventEntries(
  programme: Awaited<ReturnType<typeof listEvents>>,
  lang: 'en' | 'es',
): Entry[] {
  return programme.map(({ record }) => {
    const local = lang === 'es' ? record.spanish : record;
    const title = local.title || record.title;
    return {
      slug: record.slug,
      title,
      text: normalizeSearch([title, local.note, record.date].join(' ')),
    };
  });
}

export async function indexSections(db: Database): Promise<SectionIndex> {
  const [posts, programme] = await Promise.all([
    listRevised(db, 'journal', listPosts(), (row) => row.slug),
    listEvents(db),
  ]);
  async function read(lang: 'en' | 'es') {
    const help = await Promise.all(
      Object.entries(helpTopics(lang)).map(async ([slug, { title, summary }]) => {
        const base = join(serverRoot, '../apps/web/src/content/help');
        const path = slug + '.mdx';
        const body =
          lang === 'es'
            ? await readFile(join(base, lang, path), 'utf8').catch(() =>
                readFile(join(base, path), 'utf8'),
              )
            : await readFile(join(base, path), 'utf8');
        return { slug, title, text: normalizeSearch([title, summary, body].join(' ')) };
      }),
    );
    const journal = posts.map(({ record }) => {
      const local = lang === 'es' ? record.spanish : record;
      return {
        slug: record.slug,
        title: local.title,
        text: normalizeSearch(
          [local.title, local.summary, ...(local.body ?? record.body)].join(' '),
        ),
      };
    });
    return { help, journal, events: eventEntries(programme, lang) };
  }
  const [en, es] = await Promise.all([read('en'), read('es')]);
  return { en, es };
}

export async function searchGroups(
  db: Database,
  products: Product[],
  query: string,
  lang: 'en' | 'es',
) {
  const [snapshot] = await db.select().from(searchSections).where(eq(searchSections.id, 'public'));
  if (!snapshot) return null;
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.length > 0 && words.every((word) => text.includes(word));
  const sections = snapshot.record[lang];
  const events = sections.events ?? eventEntries(await listEvents(db), lang);
  return {
    products: products.slice(0, 8),
    brands: [...new Set(products.map((piece) => piece.brand))]
      .filter((brand) => matches(normalizeSearch(brand)))
      .slice(0, 8)
      .map((title) => ({ slug: catalogSlug(title), title })),
    journal: ranked(sections.journal, words),
    help: ranked(sections.help, words),
    events: ranked(events, words),
  };
}
