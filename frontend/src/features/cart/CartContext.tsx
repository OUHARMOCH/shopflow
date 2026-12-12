import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import type { Product } from '@/api/types';
import { MAX_QUANTITY_PER_ITEM } from '@/lib/pricing';
import { cartReducer, cartTotals, type CartLine } from './cartReducer';

const STORAGE_KEY = 'shopflow.cart.v1';

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  drawerOpen: boolean;
  lastAdded: string | null;
  addProduct(product: Product, quantity?: number): void;
  setQuantity(productId: string, quantity: number): void;
  remove(productId: string): void;
  clear(): void;
  openDrawer(): void;
  closeDrawer(): void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, readStoredCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* stockage plein ou désactivé : le panier reste en mémoire */
    }
  }, [lines]);

  const addProduct = useCallback((product: Product, quantity = 1) => {
    dispatch({
      type: 'add',
      quantity,
      line: {
        productId: product.id,
        name: product.name,
        price: product.price,
        categorySlug: product.categorySlug,
        imageUrl: product.imageUrl,
        maxQuantity: Math.min(product.availableStock, MAX_QUANTITY_PER_ITEM),
      },
    });
    setLastAdded(product.id);
    setDrawerOpen(true);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const { itemCount, subtotal } = cartTotals(lines);
    return {
      lines, itemCount, subtotal, drawerOpen, lastAdded,
      addProduct,
      setQuantity: (productId, quantity) => dispatch({ type: 'setQuantity', productId, quantity }),
      remove: (productId) => dispatch({ type: 'remove', productId }),
      clear: () => dispatch({ type: 'clear' }),
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    };
  }, [lines, drawerOpen, lastAdded, addProduct]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return ctx;
}
