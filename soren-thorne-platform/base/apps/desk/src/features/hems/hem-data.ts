import type { HemTicket } from '@st/shared/contracts/hems';

export const stageLabels = {
  'taken-in': 'Taken in',
  'with-tailor': 'With the tailor',
  back: 'Back in the shop',
  ready: 'Ready',
  collected: 'Collected',
} satisfies Record<HemTicket['status'], string>;
export type Stage = keyof typeof stageLabels;
export const stages = Object.keys(stageLabels) as Stage[];
export const hemPath = '/desk/hems';
export const hemApi = '/api/desk/hems';
export type HemPage = {
  rows: HemTicket[];
  total: number;
  unfiltered: number;
  page: number;
  pageSize: number;
  roundDate: string;
  stages?: Record<HemTicket['status'], number>;
};

export type ReceiptLine = {
  purchaseId: string;
  shopId: string;
  name: string;
  slug: string;
  size: string;
  at: string;
  eligible: boolean;
};
export type PurchaseLookup = {
  customer: { id: string; name: string; phone: string } | null;
  items: ReceiptLine[];
  promisedDate: string;
};
