import type { ShippingMethod } from '@/api/types';

/** Mêmes règles que ShippingPolicy côté Order Service. */
export const FREE_SHIPPING_THRESHOLD = 500;
const STANDARD_FEE = 35;
const EXPRESS_FEE = 49;

export function shippingCost(subtotal: number, method: ShippingMethod): number {
  if (method === 'EXPRESS') return EXPRESS_FEE;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_FEE;
}

export const MAX_QUANTITY_PER_ITEM = 5;
