import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';

export const OfflineBanner = memo(function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const { colors, typography, spacing } = useTheme();
  const { t } = useTranslation();

  if (!isOffline) return null;

  return (
    <View
      style={[styles.banner, { backgroundColor: colors.warning, padding: spacing.sm }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite">
      <Text style={[typography.bodySmall, { color: colors.textInverse, textAlign: 'center' }]}>
        {t('common.offline')}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  banner: {},
});
