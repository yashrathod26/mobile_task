import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';
import { Button } from '@/shared/components/Button';

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorView = memo(function ErrorView({ message, onRetry }: ErrorViewProps) {
  const { colors, typography, spacing } = useTheme();

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={[typography.h3, { color: colors.error, marginBottom: spacing.sm }]}>
        Error
      </Text>
      <Text
        style={[
          typography.body,
          { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.md },
        ]}>
        {message}
      </Text>
      {onRetry && <Button title="Retry" onPress={onRetry} variant="outline" size="sm" />}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
});
