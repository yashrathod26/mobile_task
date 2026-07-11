import { logger } from '@/core/logging/logger';
import { getJSON, setJSON, StorageKeys } from '@/core/storage/storage';

export type SyncActionType =
  | 'CREATE_BOOKING'
  | 'CANCEL_BOOKING'
  | 'UPDATE_CART';

export interface SyncAction {
  id: string;
  type: SyncActionType;
  payload: Record<string, unknown>;
  createdAt: string;
  retries: number;
}

type SyncHandler = (action: SyncAction) => Promise<void>;

class SyncQueue {
  private handlers: Map<SyncActionType, SyncHandler> = new Map();
  private processing = false;

  getQueue(): SyncAction[] {
    return getJSON<SyncAction[]>(StorageKeys.SYNC_QUEUE, []);
  }

  private saveQueue(queue: SyncAction[]) {
    setJSON(StorageKeys.SYNC_QUEUE, queue);
  }

  registerHandler(type: SyncActionType, handler: SyncHandler) {
    this.handlers.set(type, handler);
  }

  enqueue(type: SyncActionType, payload: Record<string, unknown>): SyncAction {
    const action: SyncAction = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type,
      payload,
      createdAt: new Date().toISOString(),
      retries: 0,
    };

    const queue = this.getQueue();
    queue.push(action);
    this.saveQueue(queue);
    logger.info('Action queued for sync', { type, id: action.id });
    return action;
  }

  async processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    try {
      let queue = this.getQueue();
      const remaining: SyncAction[] = [];

      for (const action of queue) {
        const handler = this.handlers.get(action.type);
        if (!handler) {
          remaining.push(action);
          continue;
        }

        try {
          await handler(action);
          logger.info('Sync action completed', { id: action.id, type: action.type });
        } catch (error) {
          action.retries += 1;
          if (action.retries < 3) {
            remaining.push(action);
            logger.warn('Sync action failed, will retry', {
              id: action.id,
              retries: action.retries,
            });
          } else {
            logger.error('Sync action permanently failed', {
              id: action.id,
              error: String(error),
            });
          }
        }
      }

      this.saveQueue(remaining);
    } finally {
      this.processing = false;
    }
  }
}

export const syncQueue = new SyncQueue();
