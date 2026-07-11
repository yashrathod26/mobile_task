import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

interface BadgeProps {
  label: string;
  color?: string;
}

export const Badge = memo(function Badge({ label, color }: BadgeProps) {
  const { colors, borderRadius, typography, spacing } = useTheme();
  const bgColor = color ?? colors.primaryLight;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bgColor + '30',
          borderRadius: borderRadius.sm,
          paddingHorizontal: spacing.sm,
          paddingVertical: 2,
        },
      ]}>
      <Text style={[typography.caption, { color: color ?? colors.primary }]}>
        {label}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
});
