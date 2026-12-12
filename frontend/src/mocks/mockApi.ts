import { ApiError } from '@/lib/http';
import { shippingCost } from '@/lib/pricing';
import type {
  Address, AddressInput, CreateOrderRequest, Order, OrderStatus, OrderStatusChange,
  Page, Product, ProductQuery, ShopApi, UserProfile,
} from '@/api/types';
import { mockCategories, mockProducts } from './data';

/**
 * API de démonstration : rejoue en mémoire le comportement des microservices,
 * y compris la saga de commande (réservation du stock puis paiement).
 * Les commandes, le profil et les adresses sont gardés dans le localStorage.
 */

const STORAGE_KEY = 'shopflow.demo.v1';
const PAYMENT_LIMIT = 20_000; // au-delà, le paiement simulé est refusé (comme SimulatedPaymentGateway)
const STEP_MS = 2_500;

interface StoredOrder extends Omit<Order, 'status' | 'history' | 'cancellationReason'> {
  failure: 'STOCK' | 'PAYMENT' | null;
}

interface DemoState {
  orders: StoredOrder[];
  profile: UserProfile;
  addresses: Address[];
  nextReference: number;
}

const initialState: DemoState = {
  orders: [],
  nextReference: 1042,
  profile: { id: 'demo-user', email: 'ouharmochm@gmail.com', firstName: 'Mustapha', lastName: 'Ouharmoch', phone: '07 11 82 33 35' },
  addresses: [
    { id: 'a-1', label: 'Domicile', isDefault: true, fullName: 'Mustapha Ouharmoch', phone: '07 11 82 33 35', street: '12, rue Al Massira, quartier Dakhla', city: 'Agadir', postalCode: '80000' },
    { id: 'a-2', label: 'Famille', isDefault: false, fullName: 'Mustapha Ouharmoch', phone: '07 11 82 33 35', street: 'Avenue Hassan II', city: 'Aït Baha', postalCode: '85150' },
  ],
};

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState, ...JSON.parse(raw) } : structuredClone(initialState);
  } catch {
    return structuredClone(initialState);
  }
}

function save(state: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* stockage indisponible (navigation privée) : la démo reste en mémoire */
  }
}

let state = load();

const delay = <T,>(value: T, ms = 250 + Math.random() * 350) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

function notFound(what: string): never {
  throw new ApiError({ status: 404, title: 'Introuvable', detail: `${what} n'existe pas ou plus.` });
}

/** Reconstitue le statut et l'historique à partir du temps écoulé, comme si les événements Kafka arrivaient. */
function materialize(order: StoredOrder): Order {
  const created = new Date(order.createdAt).getTime();
  const elapsed = Date.now() - created;
  const at = (step: number) => new Date(created + step * STEP_MS).toISOString();
  const history: OrderStatusChange[] = [{ status: 'PENDING', reason: null, changedAt: order.createdAt }];
  let status: OrderStatus = 'PENDING';
  let reason: string | null = null;

  if (elapsed >= STEP_MS) {
    if (order.failure === 'STOCK') {
      status = 'CANCELLED';
      reason = 'Stock insuffisant pour un des articles. Aucun montant n’a été prélevé.';
    } else {
      status = 'STOCK_RESERVED';
    }
    history.push({ status, reason, changedAt: at(1) });
  }
  if (elapsed >= STEP_MS * 2 && status === 'STOCK_RESERVED') {
    if (order.failure === 'PAYMENT') {
      status = 'CANCELLED';
      reason = 'Paiement refusé par la banque. Le stock réservé a été libéré.';
    } else {
      status = 'CONFIRMED';
    }
    history.push({ status, reason, changedAt: at(2) });
  }
  const { failure: _failure, ...rest } = order;
  return { ...rest, status, history, cancellationReason: reason };
}

function matches(product: Product, query: ProductQuery): boolean {
  if (query.category && product.categorySlug !== query.category) return false;
  if (query.q) {
    const needle = query.q.toLocaleLowerCase('fr');
    if (!`${product.name} ${product.categoryName} ${product.sku}`.toLocaleLowerCase('fr').includes(needle)) return false;
  }
  if (query.minPrice !== undefined && product.price < query.minPrice) return false;
  if (query.maxPrice !== undefined && product.price > query.maxPrice) return false;
  if (query.inStock && product.stockStatus === 'OUT_OF_STOCK') return false;
  if (query.promo && !product.oldPrice) return false;
  if (query.featured && !product.featured) return false;
  return true;
}

function sortProducts(list: Product[], sort: ProductQuery['sort']): Product[] {
  const sorted = [...list];
  switch (sort) {
    case 'price,asc': return sorted.sort((a, b) => a.price - b.price);
    case 'price,desc': return sorted.sort((a, b) => b.price - a.price);
    case 'rating,desc': return sorted.sort((a, b) => b.rating - a.rating);
    case 'createdAt,desc': return sorted.reverse();
    default: return sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export const mockApi: ShopApi = {
  listCategories: () => delay(mockCategories),

  listProducts: (query) => {
    const size = query.size ?? 9;
    const page = query.page ?? 0;
    const filtered = sortProducts(mockProducts.filter((p) => matches(p, query)), query.sort);
    const result: Page<Product> = {
      content: filtered.slice(page * size, page * size + size),
      page, size,
      totalElements: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    };
    return delay(result);
  },

  getProduct: (id) => {
    const product = mockProducts.find((p) => p.id === id);
    return product ? delay(product) : Promise.reject(notFound('Ce produit'));
  },

  placeOrder: (request: CreateOrderRequest) => {
    if (request.items.length === 0) {
      return Promise.reject(new ApiError({ status: 400, title: 'Panier vide', detail: 'Ajoutez au moins un article.' }));
    }
    let failure: StoredOrder['failure'] = null;
    const items = request.items.map(({ productId, quantity }) => {
      const product = mockProducts.find((p) => p.id === productId) ?? notFound('Un des produits');
      if (product.availableStock < quantity) failure = 'STOCK';
      return { productId, productName: product.name, unitPrice: product.price, quantity, lineTotal: product.price * quantity };
    });
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping = shippingCost(subtotal, request.shippingMethod);
    const total = subtotal + shipping;
    if (!failure && request.paymentMethod === 'CARD' && total > PAYMENT_LIMIT) failure = 'PAYMENT';

    const order: StoredOrder = {
      id: crypto.randomUUID(),
      reference: `ORD-${state.nextReference}`,
      items, subtotal, shippingCost: shipping, totalAmount: total,
      shippingAddress: request.shippingAddress,
      shippingMethod: request.shippingMethod,
      paymentMethod: request.paymentMethod,
      createdAt: new Date().toISOString(),
      failure,
    };
    state = { ...state, orders: [order, ...state.orders], nextReference: state.nextReference + 1 };
    save(state);
    return delay(materialize(order), 700);
  },

  getOrder: (id) => {
    const order = state.orders.find((o) => o.id === id);
    return order ? delay(materialize(order), 150) : Promise.reject(notFound('Cette commande'));
  },

  listMyOrders: () => delay(state.orders.map(materialize)),

  getProfile: () => delay(state.profile),

  updateProfile: (changes) => {
    state = { ...state, profile: { ...state.profile, ...changes } };
    save(state);
    return delay(state.profile);
  },

  listAddresses: () => delay(state.addresses),

  saveAddress: (input: AddressInput, id?: string) => {
    const address: Address = { ...input, id: id ?? crypto.randomUUID() };
    let addresses = id ? state.addresses.map((a) => (a.id === id ? address : a)) : [...state.addresses, address];
    if (address.isDefault) addresses = addresses.map((a) => ({ ...a, isDefault: a.id === address.id }));
    state = { ...state, addresses };
    save(state);
    return delay(address);
  },

  deleteAddress: (id) => {
    state = { ...state, addresses: state.addresses.filter((a) => a.id !== id) };
    save(state);
    return delay(undefined);
  },
};
