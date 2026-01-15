/**
 * Offline Mode Hook
 * Handles offline-first architecture with action queueing
 */

import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as Network from 'expo-network';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_QUEUE_KEY = 'offline_action_queue';
const OFFLINE_CACHE_KEY = 'offline_cache';

export interface OfflineAction {
  id: string;
  type: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  timestamp: number;
  retries: number;
}

export interface OfflineState {
  isOnline: boolean;
  isOffline: boolean;
  queueLength: number;
  syncing: boolean;
}

export function useOfflineMode() {
  const [isOnline, setIsOnline] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [queueLength, setQueueLength] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Check initial network status
    checkNetworkStatus();

    // Monitor network status
    const interval = setInterval(checkNetworkStatus, 5000);

    // Process queue when online
    if (isOnline) {
      processOfflineQueue();
    }

    return () => clearInterval(interval);
  }, [isOnline]);

  const checkNetworkStatus = async () => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      const online = networkState.isConnected && networkState.isInternetReachable;
      setIsOnline(online);
      setIsOffline(!online);
    } catch (error) {
      console.error('Error checking network status:', error);
      setIsOnline(false);
      setIsOffline(true);
    }
  };

  const queueAction = async (action: Omit<OfflineAction, 'id' | 'timestamp' | 'retries'>) => {
    try {
      const queue = await getOfflineQueue();
      const newAction: OfflineAction = {
        ...action,
        id: `${action.type}-${Date.now()}-${Math.random()}`,
        timestamp: Date.now(),
        retries: 0,
      };

      queue.push(newAction);
      await saveOfflineQueue(queue);
      setQueueLength(queue.length);

      // Try to process immediately if online
      if (isOnline) {
        processOfflineQueue();
      }
    } catch (error) {
      console.error('Error queueing action:', error);
    }
  };

  const processOfflineQueue = async () => {
    if (syncing || !isOnline) return;

    setSyncing(true);
    try {
      const queue = await getOfflineQueue();
      if (queue.length === 0) {
        setSyncing(false);
        return;
      }

      const processedActions: OfflineAction[] = [];
      const failedActions: OfflineAction[] = [];

      for (const action of queue) {
        try {
          // Attempt to execute action
          const success = await executeAction(action);
          if (success) {
            processedActions.push(action);
          } else {
            // Retry logic
            if (action.retries < 3) {
              action.retries++;
              failedActions.push(action);
            } else {
              // Max retries reached, remove from queue
              console.warn(`Action ${action.id} failed after ${action.retries} retries`);
            }
          }
        } catch (error) {
          console.error(`Error processing action ${action.id}:`, error);
          if (action.retries < 3) {
            action.retries++;
            failedActions.push(action);
          }
        }
      }

      // Update queue with remaining actions
      await saveOfflineQueue(failedActions);
      setQueueLength(failedActions.length);

      // Invalidate relevant queries
      if (processedActions.length > 0) {
        processedActions.forEach((action) => {
          // Invalidate queries based on action type
          if (action.type.includes('case')) {
            queryClient.invalidateQueries({ queryKey: ['patient-cases'] });
          } else if (action.type.includes('appointment')) {
            queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
          } else if (action.type.includes('message')) {
            queryClient.invalidateQueries({ queryKey: ['patient-messages'] });
          }
        });
      }
    } catch (error) {
      console.error('Error processing offline queue:', error);
    } finally {
      setSyncing(false);
    }
  };

  const executeAction = async (action: OfflineAction): Promise<boolean> => {
    try {
      // This would make the actual API call
      // For now, return true as a placeholder
      // In production, implement actual API calls here
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}${action.endpoint}`,
        {
          method: action.method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: action.data ? JSON.stringify(action.data) : undefined,
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Error executing action:', error);
      return false;
    }
  };

  const getOfflineQueue = async (): Promise<OfflineAction[]> => {
    try {
      const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      return queueJson ? JSON.parse(queueJson) : [];
    } catch (error) {
      console.error('Error getting offline queue:', error);
      return [];
    }
  };

  const saveOfflineQueue = async (queue: OfflineAction[]) => {
    try {
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error saving offline queue:', error);
    }
  };

  const clearQueue = async () => {
    try {
      await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
      setQueueLength(0);
    } catch (error) {
      console.error('Error clearing queue:', error);
    }
  };

  return {
    isOnline,
    isOffline,
    queueLength,
    syncing,
    queueAction,
    processOfflineQueue,
    clearQueue,
  };
}
