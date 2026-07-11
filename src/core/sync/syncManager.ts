import NetInfo from '@react-native-community/netinfo';
import { logger } from '@/core/logging/logger';
import { syncQueue } from '@/core/sync/syncQueue';

let unsubscribe: (() => void) | null = null;

export function startSyncManager() {
  if (unsubscribe) return;

  unsubscribe = NetInfo.addEventListener(state => {
    if (state.isConnected) {
      logger.info('Network restored, processing sync queue');
      syncQueue.processQueue().catch(error => {
        logger.error('Sync queue processing failed', { error: String(error) });
      });
    }
  });
}

export function stopSyncManager() {
  unsubscribe?.();
  unsubscribe = null;
}

export async function triggerSync() {
  const state = await NetInfo.fetch();
  if (state.isConnected) {
    await syncQueue.processQueue();
  }
}
