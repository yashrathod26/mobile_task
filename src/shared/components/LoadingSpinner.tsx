import React, { memo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner = memo(function LoadingSpinner({
  message,
}: LoadingSpinnerProps) {
  const { colors, typography } = useTheme();

  return (
    <View style={styles.container} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={colors.primary} />
      {message && (
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 12 }]}>
          {message}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
});
