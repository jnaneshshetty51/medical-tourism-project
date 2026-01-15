/**
 * Sync Service
 * Handles automatic synchronization of queued actions when coming back online
 */

import { isOnline, getSyncQueue, removeFromSyncQueue, clearSyncQueue } from '../lib/offline';
import { casesService } from './api/cases';

export interface SyncResult {
  success: boolean;
  itemId: string;
  error?: string;
}

/**
 * Process sync queue and attempt to sync all pending items
 */
export async function processSyncQueue(): Promise<SyncResult[]> {
  const results: SyncResult[] = [];
  const queue = await getSyncQueue();
  
  if (queue.length === 0) {
    return results;
  }

  const online = await isOnline();
  if (!online) {
    return results; // Can't sync if offline
  }

  for (const item of queue) {
    try {
      let success = false;

      switch (item.type) {
        case 'opinion':
          if (item.action === 'create') {
            // Submit opinion
            await casesService.submitOpinion(item.data.caseId, {
              opinion: item.data.opinion,
              diagnosis: item.data.diagnosis,
              recommendations: item.data.recommendations,
              treatmentPlan: item.data.treatmentPlan,
              supportingDocuments: item.data.supportingDocuments,
            });
            success = true;
          }
          break;

        case 'case':
          // Handle case updates if needed
          break;

        case 'document':
          // Handle document uploads if needed
          break;
      }

      if (success) {
        await removeFromSyncQueue(item.id);
        results.push({
          success: true,
          itemId: item.id,
        });
      } else {
        results.push({
          success: false,
          itemId: item.id,
          error: 'Unknown action type',
        });
      }
    } catch (error: any) {
      results.push({
        success: false,
        itemId: item.id,
        error: error.message || 'Sync failed',
      });
    }
  }

  return results;
}

/**
 * Start automatic sync monitoring
 * Checks for online status and processes queue periodically
 */
export function startAutoSync(intervalMs: number = 30000) {
  let syncInterval: NodeJS.Timeout | null = null;

  const checkAndSync = async () => {
    const online = await isOnline();
    if (online) {
      const queue = await getSyncQueue();
      if (queue.length > 0) {
        await processSyncQueue();
      }
    }
  };

  // Initial check
  checkAndSync();

  // Set up interval
  syncInterval = setInterval(checkAndSync, intervalMs);

  return {
    stop: () => {
      if (syncInterval) {
        clearInterval(syncInterval);
        syncInterval = null;
      }
    },
  };
}
