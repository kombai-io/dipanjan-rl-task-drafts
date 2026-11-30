import { z } from 'zod';
import { clockParams, pageNumber, pageSize } from './service.ts';
export const directoryQuery = clockParams.extend({
  country: z.string().trim().max(2).default(''),
  category: z.string().trim().max(80).default(''),
  page: pageNumber.default(1),
  pageSize: pageSize.default(25),
});
export type BrandEntry = {
  id: string;
  name: string;
  country: string;
  city: string;
  online: boolean;
  categories: string[];
  note: string;
  spanishNote: string;
};
export type DirectoryPage = {
  rows: BrandEntry[];
  total: number;
  unfilteredTotal: number;
  countries: string[];
  categories: string[];
  page: number;
  pageSize: number;
};
