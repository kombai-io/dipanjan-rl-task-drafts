/* Shapes of the records the shop system sends us (shop-system/seed/). */

export type ShopStatus = 'open' | 'closed' | 'opening';

export type Store = {
  id: string;
  status: ShopStatus; // only `open` shops take reservations
  name: string;
  street: string;
  shortAddress: string;
  city: string;
  phone: string | null;
  opened: string | null;
  about: string;
  hours: string[][]; // for display: [["Tue–Sat", "11am–7pm"], …]
  openHours: Record<string, string[] | null>; // mon…sun → ["11:00", "19:00"], or null when closed
  barHours: string[][] | null;
  pickupReady: string | null;
  pickupRules: { readyAfterHours?: number; sameDayCutoff?: string; readyNextOpenDay?: boolean };
  fittingRooms: number; // 0 where there isn't one
  wineBar: boolean;
  access: string | null;
  closures: { date: string; note: string }[]; // dates closed besides the weekly day off
  holidayHours: { date: string; hours: string; open: string[] | null }[]; // replace openHours on that date
  scheduled: { from: string; changes: Partial<Store>; note: string }[]; // changes that take effect on `from`
  gettingThere: string;
  transitMinutes: Record<string, number>; // minutes by transit to each other shop
  shopPage: string | null;
  mapUrl: string | null;
  nearestSubway: string | null;
  pickupNotice: string | null;
  returnsWindowDays: number;
  payment: string[];
  lateOpening: string | null;
  contact: { email: string | null; instagram: string | null };
  [field: string]: unknown;
};

/* slug → shop id → size → count */
export type Stock = Record<string, Record<string, Record<string, number>>>;

export type StockExport = { exportedAt: string; stock: Stock };

export type Movement = {
  at: string; // UTC
  shop: string;
  slug: string;
  size: string;
  qty: number; // negative for sales and holds
  type: 'sale' | 'delivery' | 'count' | 'return' | 'hold' | 'release';
  ref?: string; // the reservation, for holds and releases
};

export type ReservationItem = {
  id: string;
  preparedAt: string | null;
  releasedAt: string | null;
  cancelledAt: string | null;
  slug: string;
  size: string;
  storeId: string; // the shop the piece is collected from
  qty: number;
  collectedAt: string | null;
  when?: string;
  whenChangedAt?: string;
};

export type Reservation = {
  ref: string;
  code: string; // goes in the link we text, so the customer doesn't have to type anything
  name: string;
  phone: string;
  email?: string;
  locale: 'en' | 'es';
  when: string; // the collection slot chosen in the cart
  whenChangedAt?: string;
  createdAt: string;
  items: ReservationItem[];
};
