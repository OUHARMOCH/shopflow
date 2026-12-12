import { MAX_QUANTITY_PER_ITEM } from '@/lib/pricing';

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  categorySlug: string;
  imageUrl?: string | null;
  quantity: number;
  /** Plafond = min(stock disponible, limite par commande). */
  maxQuantity: number;
}

export type CartAction =
  | { type: 'add'; line: Omit<CartLine, 'quantity'>; quantity: number }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' };

const clamp = (value: number, max: number) => Math.max(1, Math.min(value, max, MAX_QUANTITY_PER_ITEM));

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const existing = lines.find((l) => l.productId === action.line.productId);
      if (existing) {
        return lines.map((l) =>
          l.productId === existing.productId
            ? { ...l, ...action.line, quantity: clamp(l.quantity + action.quantity, action.line.maxQuantity) }
            : l,
        );
      }
      return [...lines, { ...action.line, quantity: clamp(action.quantity, action.line.maxQuantity) }];
    }
    case 'setQuantity':
      return lines.map((l) => (l.productId === action.productId ? { ...l, quantity: clamp(action.quantity, l.maxQuantity) } : l));
    case 'remove':
      return lines.filter((l) => l.productId !== action.productId);
    case 'clear':
      return [];
  }
}

export function cartTotals(lines: CartLine[]) {
  return {
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
  };
}
