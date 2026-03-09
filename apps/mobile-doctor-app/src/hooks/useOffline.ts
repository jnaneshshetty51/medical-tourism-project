/**
 * Offline Support Hook
 */

import { useState, useEffect } from 'react';
import { isOnline, cacheData, getCachedData, addToSyncQueue, getSyncQueue } from '../lib/offline';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { processSyncQueue } from '../services/syncService';

/**
 * Hook to check online/offline status
 */
export function useOnlineStatus() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkStatus = async () => {
    const status = await isOnline();
    setOnline(status);
  };

  return online;
}

/**
 * Hook for offline-aware queries
 */
export function useOfflineQuery<T>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  options?: any
) {
  const online = useOnlineStatus();
  const cacheKey = queryKey.join('_');

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const data = await queryFn();
      // Cache for offline access
      await cacheData(cacheKey, data);
      return data;
    },
    enabled: online || options?.enabled !== false,
    staleTime: options?.staleTime || 5 * 60 * 1000,
    ...options,
  });

  // Try to load from cache if offline and no data
  useEffect(() => {
    if (!online && !query.data && !query.isLoading) {
      loadCachedData();
    }
  }, [online, query.data, query.isLoading]);

  const loadCachedData = async () => {
    const cached = await getCachedData<T>(cacheKey);
    if (cached) {
      // Manually set the cached data in query client
      const queryClient = useQueryClient();
      queryClient.setQueryData(queryKey, cached);
    }
  };

  return {
    ...query,
    isOnline: online,
    isOffline: !online,
  };
}

/**
 * Hook for offline-aware mutations
 */
export function useOfflineMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData) => void;
    onError?: (error: any) => void;
    invalidateQueries?: string[][];
  }
) {
  const online = useOnlineStatus();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (variables: TVariables) => {
      if (online) {
        return await mutationFn(variables);
      } else {
        // Queue for sync when online
        const syncItem = {
          id: `sync_${Date.now()}_${Math.random()}`,
          type: 'opinion' as const,
          action: 'create' as const,
          data: variables,
          timestamp: Date.now(),
        };
        await addToSyncQueue(syncItem);
        throw new Error('OFFLINE_QUEUED');
      }
    },
    onSuccess: (data) => {
      if (options?.invalidateQueries) {
        options.invalidateQueries.forEach((key) => {
          queryClient.invalidateQueries({ queryKey: key });
        });
      }
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      if (error.message === 'OFFLINE_QUEUED') {
        // Mutation was queued, show success message
        options?.onSuccess?.(null as any);
      } else {
        options?.onError?.(error);
      }
    },
  });

  return {
    ...mutation,
    isOnline: online,
    isOffline: !online,
  };
}

/**
 * Hook to get sync queue status
 */
export function useSyncQueue() {
  const [queue, setQueue] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);
  const online = useOnlineStatus();

  useEffect(() => {
    loadQueue();
    const interval = setInterval(loadQueue, 10000);
    return () => clearInterval(interval);
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (online && queue.length > 0 && !syncing) {
      handleSync();
    }
  }, [online, queue.length]);

  const loadQueue = async () => {
    const syncQueue = await getSyncQueue();
    setQueue(syncQueue);
  };

  const handleSync = async () => {
    if (!online || syncing) return;
    
    setSyncing(true);
    try {
      const results = await processSyncQueue();
      await loadQueue(); // Reload queue after sync
      
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;
      
      if (successCount > 0) {
        if (__DEV__) console.log(`Synced ${successCount} item(s) successfully`);
      }
      if (failCount > 0) {
        console.warn(`${failCount} item(s) failed to sync`);
      }
    } catch (error) {
      console.error('Sync error:', error);
    } finally {
      setSyncing(false);
    }
  };

  return {
    queue,
    queueLength: queue.length,
    hasPendingSync: queue.length > 0,
    isOnline: online,
    syncing,
    sync: handleSync,
  };
}
