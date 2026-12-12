import { cartReducer, cartTotals, type CartLine } from './cartReducer';

const casque = { productId: 'p1', name: 'Casque', price: 899, categorySlug: 'audio', maxQuantity: 24 };
const montre = { productId: 'p2', name: 'Montre', price: 1290, categorySlug: 'objets-connectes', maxQuantity: 3 };

describe('cartReducer', () => {
  it('ajoute un article puis cumule les quantités', () => {
    let cart: CartLine[] = cartReducer([], { type: 'add', line: casque, quantity: 1 });
    cart = cartReducer(cart, { type: 'add', line: casque, quantity: 2 });
    expect(cart).toHaveLength(1);
    expect(cart[0]?.quantity).toBe(3);
  });

  it('ne dépasse jamais le stock disponible', () => {
    const cart = cartReducer([], { type: 'add', line: montre, quantity: 10 });
    expect(cart[0]?.quantity).toBe(3);
  });

  it('plafonne à 5 par article et ne descend pas sous 1', () => {
    let cart = cartReducer([], { type: 'add', line: casque, quantity: 1 });
    cart = cartReducer(cart, { type: 'setQuantity', productId: 'p1', quantity: 9 });
    expect(cart[0]?.quantity).toBe(5);
    cart = cartReducer(cart, { type: 'setQuantity', productId: 'p1', quantity: 0 });
    expect(cart[0]?.quantity).toBe(1);
  });

  it('supprime et calcule les totaux', () => {
    let cart = cartReducer([], { type: 'add', line: casque, quantity: 1 });
    cart = cartReducer(cart, { type: 'add', line: montre, quantity: 2 });
    expect(cartTotals(cart)).toEqual({ itemCount: 3, subtotal: 899 + 2 * 1290 });
    cart = cartReducer(cart, { type: 'remove', productId: 'p2' });
    expect(cartTotals(cart).subtotal).toBe(899);
  });
});
