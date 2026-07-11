import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToast, ToastType } from '@/core/toast/ToastContext';
import { useTheme } from '@/core/theme/ThemeContext';

const toastColors: Record<ToastType, string> = {
  success: '#2D6A4F',
  error: '#E63946',
  info: '#457B9D',
  warning: '#F4A261',
};

export function ToastContainer() {
  const { toasts } = useToast();
  const { colors, spacing, borderRadius, typography } = useTheme();
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  return (
    <View
      style={[styles.container, { top: insets.top + spacing.sm }]}
      pointerEvents="box-none"
      accessibilityRole="alert">
      {toasts.map(toast => (
        <View
          key={toast.id}
          style={[
            styles.toast,
            {
              backgroundColor: toastColors[toast.type],
              borderRadius: borderRadius.md,
            },
          ]}
          accessibilityLabel={toast.message}
          accessibilityLiveRegion="polite">
          <Text style={[typography.bodySmall, { color: colors.textInverse }]}>
            {toast.message}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});
