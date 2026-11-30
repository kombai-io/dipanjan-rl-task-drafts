import type { ReservationItem } from '../types.ts';
import type { CustomerProfile, StaffProfile } from './session.ts';
import type { AccountPurchase } from './account.ts';

export type OfficeShop = { id: string; name: string };
export type OfficeCustomer = CustomerProfile & { joinedAt: string };
export interface OfficeCustomers {
  rows: OfficeCustomer[];
  shops: OfficeShop[];
  total: number;
}
export interface OfficeReservation {
  ref: string;
  createdAt: string;
  when: string;
  items: (ReservationItem & {
    name: string;
    status: 'Holding' | 'Collected' | 'Expired' | 'Released' | 'Cancelled';
  })[];
}
export type OfficePurchase = Omit<AccountPurchase, 'phone' | 'items'> & {
  items: (AccountPurchase['items'][number] & { name: string })[];
};
export interface OfficeCustomerDetail {
  customer: OfficeCustomer;
  shops: OfficeShop[];
  reservations: OfficeReservation[];
  purchases: OfficePurchase[];
}
export interface OfficeStaff {
  rows: StaffProfile[];
  shops: OfficeShop[];
}
export interface OfficeStaffDetail {
  member: StaffProfile;
  shop: OfficeShop | null;
}
export interface OfficeReportRange {
  from: string;
  to: string;
}
export interface OfficeDailyReport extends OfficeReportRange {
  shops: OfficeShop[];
  rows: { shopId: string; day: string; lines: number; pieces: number }[];
}
export interface OfficeCollectionReport extends OfficeReportRange {
  shops: OfficeShop[];
  rows: {
    shopId: string;
    collected: number;
    expired: number;
    holding: number;
    released: number;
    cancelled: number;
  }[];
}
