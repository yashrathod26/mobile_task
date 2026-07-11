import React, { memo, useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import Ionicons from '@react-native-vector-icons/ionicons/static';
import { useTheme } from '@/core/theme/ThemeContext';
import { SearchBar } from '@/shared/components/SearchBar';
import { FilterChip } from '@/shared/components/FilterChip';
import { Card } from '@/shared/components/Card';
import { Badge } from '@/shared/components/Badge';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ErrorView } from '@/shared/components/ErrorView';
import { EmptyState } from '@/shared/components/EmptyState';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useHealthRecords } from '@/modules/health-records/hooks/useHealthRecords';
import {
  GroupBy,
  GroupedRecords,
  HealthRecord,
  HealthRecordType,
} from '@/data/generators/healthRecords';
import { formatDate } from '@/shared/utils/format';
import { PaginatedResponse } from '@/core/api/types';

const RECORD_TYPES: { label: string; value: HealthRecordType }[] = [
  { label: 'Lab', value: 'lab_report' },
  { label: 'Rx', value: 'prescription' },
  { label: 'Visit', value: 'consultation' },
  { label: 'Vaccine', value: 'vaccination' },
  { label: 'Allergy', value: 'allergy' },
];

const TYPE_COLORS: Record<HealthRecordType, string> = {
  lab_report: '#457B9D',
  prescription: '#2D6A4F',
  consultation: '#6C5CE7',
  vaccination: '#E17055',
  allergy: '#E63946',
};

const RecordCard = memo(function RecordCard({ record }: { record: HealthRecord }) {
  const { colors, typography, spacing } = useTheme();
  const { t } = useTranslation();

  const typeLabel = RECORD_TYPES.find(rt => rt.value === record.type)?.label ?? record.type;

  return (
    <Card style={{ marginBottom: spacing.sm }}>
      <View style={styles.header}>
        <Badge label={typeLabel} color={TYPE_COLORS[record.type]} />
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {formatDate(record.date)}
        </Text>
      </View>
      <Text style={[typography.h3, { color: colors.text, marginTop: spacing.xs }]}>
        {record.title}
      </Text>
      <Text style={[typography.bodySmall, { color: colors.textSecondary, marginTop: 4 }]}>
        {record.description}
      </Text>
      {record.doctorName && (
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
          {record.doctorName}
        </Text>
      )}
      {record.tags.length > 0 && (
        <View style={styles.tags}>
          {record.tags.map(tag => (
            <Badge key={tag} label={tag} />
          ))}
        </View>
      )}
      {record.attachments.length > 0 && (
        <View style={styles.attachments}>
          <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: 4 }]}>
            {t('records.attachments')}:
          </Text>
          <View style={styles.attachmentRow}>
            {record.attachments.map(att => (
              <View
                key={att.id}
                style={[styles.thumbnail, { backgroundColor: att.thumbnailColor }]}
                accessibilityLabel={`${att.type} attachment: ${att.name}`}>
                <Ionicons
                  name={att.type === 'pdf' ? 'document-text-outline' : 'image-outline'}
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
            ))}
          </View>
        </View>
      )}
    </Card>
  );
});

type ListItem =
  | { type: 'header'; key: string; title: string }
  | { type: 'record'; key: string; record: HealthRecord };

export function HealthRecordsScreen() {
  const { t } = useTranslation();
  const { colors, spacing, typography } = useTheme();
  const [search, setSearch] = useState('');
  const [recordType, setRecordType] = useState<HealthRecordType | ''>('');
  const [groupBy, setGroupBy] = useState<GroupBy>('none');
  const debouncedSearch = useDebounce(search);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      type: recordType || undefined,
      groupBy,
    }),
    [debouncedSearch, recordType, groupBy],
  );

  const { data, isLoading, isError, error, refetch } = useHealthRecords(filters);

  const listData = useMemo((): ListItem[] => {
    if (!data) return [];

    if (groupBy !== 'none' && Array.isArray(data)) {
      const grouped = data as GroupedRecords[];
      const items: ListItem[] = [];
      for (const group of grouped) {
        items.push({ type: 'header', key: `header-${group.key}`, title: group.key });
        for (const record of group.records.slice(0, 50)) {
          items.push({ type: 'record', key: record.id, record });
        }
      }
      return items;
    }

    const paginated = data as PaginatedResponse<HealthRecord>;
    return paginated.data.map(record => ({
      type: 'record' as const,
      key: record.id,
      record,
    }));
  }, [data, groupBy]);

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => {
      if (item.type === 'header') {
        return (
          <Text
            style={[
              typography.h3,
              { color: colors.primary, marginVertical: spacing.sm, marginTop: spacing.md },
            ]}>
            {item.title}
          </Text>
        );
      }
      return <RecordCard record={item.record} />;
    },
    [colors, typography, spacing],
  );

  const getItemType = useCallback((item: ListItem) => item.type, []);

  if (isLoading) return <LoadingSpinner message={t('common.loading')} />;
  if (isError) return <ErrorView message={(error as Error).message} onRetry={refetch} />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.md }}>
        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.sm }]}>
          {t('records.title')}
        </Text>
        <SearchBar value={search} onChangeText={setSearch} placeholder={t('common.search')} />
        <View style={styles.filters}>
          {RECORD_TYPES.map(rt => (
            <FilterChip
              key={rt.value}
              label={rt.label}
              selected={recordType === rt.value}
              onPress={() => setRecordType(recordType === rt.value ? '' : rt.value)}
            />
          ))}
        </View>
        <View style={styles.filters}>
          <FilterChip
            label={t('records.groupByMonth')}
            selected={groupBy === 'month'}
            onPress={() => setGroupBy(groupBy === 'month' ? 'none' : 'month')}
          />
          <FilterChip
            label={t('records.groupByYear')}
            selected={groupBy === 'year'}
            onPress={() => setGroupBy(groupBy === 'year' ? 'none' : 'year')}
          />
        </View>
      </View>

      <FlashList
        data={listData}
        renderItem={renderItem}
        keyExtractor={item => item.key}
        getItemType={getItemType}
        ListEmptyComponent={<EmptyState title={t('common.noResults')} />}
        contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  attachments: { marginTop: 8 },
  attachmentRow: { flexDirection: 'row', gap: 8 },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
