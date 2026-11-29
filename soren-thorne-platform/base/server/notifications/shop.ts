import shops from '../../shop-system/seed/shops.json';
import type { Store } from '@st/shared/types';

export const HOME_SHOP = 'red-hook';
const record = shops.find((shop) => shop.id === HOME_SHOP);
if (!record) throw new Error('The notification shop is missing.');
export const homeShop = record as unknown as Store;
