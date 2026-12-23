import { LocalStorageAdapter } from './localStorageAdapter';
import type { StorageAdapter } from './types';

/**
 * Active repository instance.
 * Future cloud backends (e.g., SupabaseAdapter or RestApiAdapter) implement StorageAdapter
 * and can be swapped here without modifying UI components.
 */
export const cmsRepository: StorageAdapter = new LocalStorageAdapter();
