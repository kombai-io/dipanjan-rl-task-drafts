import { officePost } from '@st/shared/contracts/office-catalog';
import type { StudioEdition } from '@st/shared/contracts/office-studio';
import { shopTime } from '@st/shared/time';
import type { Transaction } from './audit.ts';
import { officeEditions } from '../office-schema.ts';
import journal from '../seed/journal.json';
export async function seedStudio(tx: Transaction) {
  const drafts = [
    {
      slug: 'the-coat-rail',
      en: 'Maren’s coats have reached the shop. Bring a jumper when you come to try them.',
      es: 'Ya están en la tienda los abrigos de Maren. Trae un jersey cuando vengas a probártelos.',
    },
    {
      slug: 'dekalb-in-the-morning',
      en: 'Jonas opens the door as the first light reaches the knitwear.',
      es: 'Jonas abre la puerta cuando la primera luz llega a las prendas de punto.',
    },
  ];
  for (const note of drafts) {
    const post = officePost.parse(journal.find((p) => p.slug === note.slug));
    const publish = shopTime(post.date + 'T10:00')!;
    const draft = { ...post, summary: note.en, spanish: { ...post.spanish, summary: note.es } };
    const stages: { version: number; action: string; at: Date; value: StudioEdition }[] = [
      {
        version: 1,
        action: 'draft',
        at: new Date(+publish - 3 * 86400000),
        value: { record: draft, state: 'draft', schedule: null, publishedVersion: 0 },
      },
      {
        version: 2,
        action: 'publish',
        at: publish,
        value: { record: post, state: 'published', schedule: null, publishedVersion: 0 },
      },
    ];
    await tx
      .insert(officeEditions)
      .values(
        stages.map((r) => ({
          ...r,
          recordId: note.slug,
          actor: 'sofie@sorenandthorne.com',
          domain: 'journal-studio',
        })),
      )
      .onConflictDoNothing();
  }
}
