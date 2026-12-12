import { config } from '@/lib/config';
import { httpApi } from './httpApi';
import { mockApi } from '@/mocks/mockApi';
import type { ShopApi } from './types';

export const api: ShopApi = config.useMocks ? mockApi : httpApi;
export * from './types';
