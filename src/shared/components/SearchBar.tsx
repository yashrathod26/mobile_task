import React, { memo } from 'react';
import { StyleSheet, TextInput, View, TextInputProps } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

interface SearchBarProps extends Omit<TextInputProps, 'style'> {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar = memo(function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
  ...props
}: SearchBarProps) {
  const { colors, borderRadius, typography, spacing } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceVariant,
          borderRadius: borderRadius.md,
          borderColor: colors.border,
        },
      ]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={[
          typography.body,
          {
            color: colors.text,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            flex: 1,
          },
        ]}
        accessibilityRole="search"
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        {...props}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
});
