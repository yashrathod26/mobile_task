import { createMMKV } from 'react-native-mmkv';
import { logger } from '@/core/logging/logger';

export const storage = createMMKV({ id: 'amrut-storage' });

export const StorageKeys = {
  CART: 'cart',
  WISHLIST: 'wishlist',
  BOOKINGS: 'bookings',
  LOCAL_BOOKINGS: 'local_bookings',
  SYNC_QUEUE: 'sync_queue',
  FEATURE_FLAGS: 'feature_flags',
  QUERY_CACHE: 'query_cache',
  AUTH_TOKEN: 'auth_token',
  THEME_MODE: 'theme_mode',
  LANGUAGE: 'language',
} as const;

export function getJSON<T>(key: string, fallback: T): T {
  try {
    const value = storage.getString(key);
    if (!value) return fallback;
    return JSON.parse(value) as T;
  } catch (error) {
    logger.warn('Failed to parse stored JSON', { key, error: String(error) });
    return fallback;
  }
}

export function setJSON<T>(key: string, value: T): void {
  try {
    storage.set(key, JSON.stringify(value));
  } catch (error) {
    logger.error('Failed to store JSON', { key, error: String(error) });
  }
}

export function remove(key: string): void {
  storage.remove(key);
}
