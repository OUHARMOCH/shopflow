import { http, toQueryString } from '@/lib/http';
import type { Address, AddressInput, Category, Order, Page, Product, ShopApi, UserProfile } from './types';

/** Implémentation réelle : tous les appels passent par l'API Gateway (/api/**). */
export const httpApi: ShopApi = {
  listCategories: () => http<Category[]>('/categories'),

  listProducts: (query) =>
    http<Page<Product>>(
      `/products${toQueryString({
        q: query.q,
        category: query.category,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        inStock: query.inStock,
        promo: query.promo,
        featured: query.featured,
        sort: query.sort === 'relevance' ? undefined : query.sort,
        page: query.page,
        size: query.size,
      })}`,
    ),

  getProduct: (id) => http<Product>(`/products/${encodeURIComponent(id)}`),

  placeOrder: (request) => http<Order>('/orders', { method: 'POST', body: JSON.stringify(request) }),
  getOrder: (id) => http<Order>(`/orders/${encodeURIComponent(id)}`),
  listMyOrders: async () => (await http<Page<Order>>('/orders?size=50')).content,

  getProfile: () => http<UserProfile>('/users/me'),
  updateProfile: (profile) => http<UserProfile>('/users/me', { method: 'PUT', body: JSON.stringify(profile) }),

  listAddresses: () => http<Address[]>('/users/me/addresses'),
  saveAddress: (address: AddressInput, id?: string) =>
    http<Address>(id ? `/users/me/addresses/${id}` : '/users/me/addresses', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(address),
    }),
  deleteAddress: (id) => http<void>(`/users/me/addresses/${id}`, { method: 'DELETE' }),
};
