/** Contrats d'API partagés entre le mode démo et l'API Gateway (miroir des DTO Spring). */

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface Category {
  id: string;
  slug: string;
  name: string;
  productCount: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  oldPrice: number | null;
  /** Image du produit (illustration ou photo), null si aucune. */
  imageUrl: string | null;
  categorySlug: string;
  categoryName: string;
  featured: boolean;
  rating: number;
  reviewCount: number;
  availableStock: number;
  stockStatus: StockStatus;
  specs: Record<string, string>;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type ProductSort = 'relevance' | 'price,asc' | 'price,desc' | 'rating,desc' | 'createdAt,desc';

export interface ProductQuery {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  promo?: boolean;
  featured?: boolean;
  sort?: ProductSort;
  page?: number;
  size?: number;
}

export type OrderStatus = 'PENDING' | 'STOCK_RESERVED' | 'CONFIRMED' | 'CANCELLED';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
}

export type ShippingMethod = 'STANDARD' | 'EXPRESS';
export type PaymentMethod = 'CARD' | 'CASH_ON_DELIVERY';

export interface CreateOrderRequest {
  items: { productId: string; quantity: number }[];
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
}

export interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusChange {
  status: OrderStatus;
  reason: string | null;
  changedAt: string;
}

export interface Order {
  id: string;
  reference: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  cancellationReason: string | null;
  createdAt: string;
  history: OrderStatusChange[];
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
}

export interface Address extends ShippingAddress {
  id: string;
  label: string;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, 'id'>;

/** Erreur au format RFC 7807 (ProblemDetail) renvoyée par les services Spring. */
export interface Problem {
  status: number;
  title: string;
  detail?: string;
  errors?: Record<string, string>;
}

export interface ShopApi {
  listCategories(): Promise<Category[]>;
  listProducts(query: ProductQuery): Promise<Page<Product>>;
  getProduct(id: string): Promise<Product>;
  placeOrder(request: CreateOrderRequest): Promise<Order>;
  getOrder(id: string): Promise<Order>;
  listMyOrders(): Promise<Order[]>;
  getProfile(): Promise<UserProfile>;
  updateProfile(profile: Omit<UserProfile, 'id' | 'email'>): Promise<UserProfile>;
  listAddresses(): Promise<Address[]>;
  saveAddress(address: AddressInput, id?: string): Promise<Address>;
  deleteAddress(id: string): Promise<void>;
}
