import React, { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export const FilterChip = memo(function FilterChip({
  label,
  selected,
  onPress,
}: FilterChipProps) {
  const { colors, borderRadius, typography, spacing } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surfaceVariant,
          borderRadius: borderRadius.full,
          borderColor: selected ? colors.primary : colors.border,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Filter: ${label}`}>
      <Text
        style={[
          typography.bodySmall,
          { color: selected ? colors.textInverse : colors.text },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
});
