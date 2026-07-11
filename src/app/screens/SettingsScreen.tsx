import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { changeLanguage } from '@/core/i18n';
import { Card } from '@/shared/components/Card';
import { FilterChip } from '@/shared/components/FilterChip';

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { colors, typography, spacing, mode, setMode } = useTheme();
  const [lang, setLang] = useState(i18n.language);

  const handleLanguageChange = (newLang: 'en' | 'hi') => {
    setLang(newLang);
    changeLanguage(newLang);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.md }]}>
      <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.lg }]}>
        Settings
      </Text>

      <Card style={{ marginBottom: spacing.md }}>
        <Text style={[typography.h3, { color: colors.text, marginBottom: spacing.sm }]}>
          Theme
        </Text>
        <View style={styles.row}>
          {(['light', 'dark', 'system'] as const).map(m => (
            <FilterChip
              key={m}
              label={m.charAt(0).toUpperCase() + m.slice(1)}
              selected={mode === m}
              onPress={() => setMode(m)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={[typography.h3, { color: colors.text, marginBottom: spacing.sm }]}>
          Language
        </Text>
        <View style={styles.row}>
          <FilterChip
            label="English"
            selected={lang === 'en'}
            onPress={() => handleLanguageChange('en')}
          />
          <FilterChip
            label="हिंदी"
            selected={lang === 'hi'}
            onPress={() => handleLanguageChange('hi')}
          />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
