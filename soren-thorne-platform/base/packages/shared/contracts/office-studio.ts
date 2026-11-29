import { z } from 'zod';
import { officePost, officeEvent } from './office-catalog.ts';
import type { OfficeEvent, OfficePost, OfficeRecord } from './office-catalog.ts';
import { revision, workKey } from './office-operations.ts';
export const studioParams = z.object({ type: z.enum(['journal', 'event']), id: workKey });
export const studioChange = z.object({
  version: revision,
  publishedVersion: revision,
  record: z.union([officePost, officeEvent]),
  schedule: z.string().datetime({ offset: true }).optional(),
  source: revision.optional(),
});
export type StudioRecord = z.infer<typeof studioChange>['record'];
export type StudioEdition = {
  record: StudioRecord;
  publishedVersion: number;
  state: 'draft' | 'scheduled' | 'published';
  schedule: string | null;
};
/** Where a post or event stands: only a draft, waiting for its publication time, or on the site. */
export type ContentStatus = 'draft' | 'scheduled' | 'published';
type Listed = { status: ContentStatus; published: boolean };
export type ListedPost = OfficeRecord<OfficePost> & Listed;
export type ListedEvent = OfficeRecord<OfficeEvent> & Listed & { booked: number; capacity: number };
