import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppProviders } from '@/app/providers/AppProviders';
import { RootNavigator } from '@/app/navigation/RootNavigator';
import { OfflineBanner } from '@/shared/components/OfflineBanner';

export default function App() {
  return (
    <AppProviders>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <OfflineBanner />
        <RootNavigator />
      </SafeAreaView>
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
