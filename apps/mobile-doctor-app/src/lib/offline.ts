/**
 * Offline Support Utilities
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';

const OFFLINE_CACHE_PREFIX = 'offline_cache_';
const SYNC_QUEUE_KEY = 'sync_queue';

export interface SyncItem {
  id: string;
  type: 'case' | 'opinion' | 'document';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
}

/**
 * Check if device is online
 */
export async function isOnline(): Promise<boolean> {
  try {
    const networkState = await Network.getNetworkStateAsync();
    return networkState.isConnected ?? false;
  } catch (error) {
    console.error('Error checking network status:', error);
    return true; // Assume online if check fails
  }
}

/**
 * Cache data for offline access
 */
export async function cacheData(key: string, data: any): Promise<void> {
  try {
    const cacheKey = `${OFFLINE_CACHE_PREFIX}${key}`;
    await AsyncStorage.setItem(cacheKey, JSON.stringify({
      data,
      timestamp: Date.now(),
    }));
  } catch (error) {
    console.error('Error caching data:', error);
  }
}

/**
 * Get cached data
 */
export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const cacheKey = `${OFFLINE_CACHE_PREFIX}${key}`;
    const cached = await AsyncStorage.getItem(cacheKey);
    if (!cached) return null;
    
    const parsed = JSON.parse(cached);
    return parsed.data as T;
  } catch (error) {
    console.error('Error getting cached data:', error);
    return null;
  }
}

/**
 * Add item to sync queue
 */
export async function addToSyncQueue(item: SyncItem): Promise<void> {
  try {
    const queue = await getSyncQueue();
    queue.push(item);
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error('Error adding to sync queue:', error);
  }
}

/**
 * Get sync queue
 */
export async function getSyncQueue(): Promise<SyncItem[]> {
  try {
    const queue = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error('Error getting sync queue:', error);
    return [];
  }
}

/**
 * Clear sync queue
 */
export async function clearSyncQueue(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
  } catch (error) {
    console.error('Error clearing sync queue:', error);
  }
}

/**
 * Remove item from sync queue
 */
export async function removeFromSyncQueue(itemId: string): Promise<void> {
  try {
    const queue = await getSyncQueue();
    const filtered = queue.filter(item => item.id !== itemId);
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing from sync queue:', error);
  }
}

/**
 * Clear all cached data
 */
export async function clearCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(key => key.startsWith(OFFLINE_CACHE_PREFIX));
    await AsyncStorage.multiRemove(cacheKeys);
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
}
