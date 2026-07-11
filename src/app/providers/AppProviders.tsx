import React, { useEffect } from 'react';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { ThemeProvider } from '@/core/theme/ThemeContext';
import { ToastProvider } from '@/core/toast/ToastContext';
import { ToastContainer } from '@/core/toast/ToastContainer';
import { ErrorBoundary } from '@/core/errors/ErrorBoundary';
import { setupMockApi } from '@/core/api/mockServer';
import { featureFlags } from '@/core/feature-flags/featureFlags';
import { startSyncManager } from '@/core/sync/syncManager';
import { syncQueue } from '@/core/sync/syncQueue';
import { apiClient } from '@/core/api/client';
import { useBookingStore } from '@/modules/consultation/store/bookingStore';
import { env } from '@/core/config/env';
import '@/core/i18n';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      gcTime: 1000 * 60 * 60 * 24,
      staleTime: 1000 * 60 * 5,
    },
  },
});

const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'amrut-query-cache',
});

setupMockApi();
featureFlags.load();

syncQueue.registerHandler('CREATE_BOOKING', async action => {
  await apiClient('/bookings', { method: 'POST', body: action.payload });
  const slotId = action.payload.slotId as string;
  useBookingStore.getState().removeLocalBookingBySlotId(slotId);
});

syncQueue.registerHandler('CANCEL_BOOKING', async action => {
  const { bookingId, slotId } = action.payload as {
    bookingId?: string;
    slotId?: string;
  };
  if (bookingId) {
    await apiClient(`/bookings/${bookingId}`, { method: 'DELETE' });
  } else if (slotId) {
    await apiClient(`/bookings/${slotId}`, { method: 'DELETE' });
  }
});

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  useEffect(() => {
    startSyncManager();
    if (env.FEATURE_FLAGS_REMOTE_URL) {
      featureFlags.fetchRemote(env.FEATURE_FLAGS_REMOTE_URL);
    }
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <ThemeProvider>
            <ToastProvider>
              <PersistQueryClientProvider
                client={queryClient}
                persistOptions={{ persister: asyncStoragePersister }}>
                {children}
                <ToastContainer />
              </PersistQueryClientProvider>
            </ToastProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
