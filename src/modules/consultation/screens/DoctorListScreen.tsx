import React, { memo, useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { SearchBar } from '@/shared/components/SearchBar';
import { FilterChip } from '@/shared/components/FilterChip';
import { Card } from '@/shared/components/Card';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ErrorView } from '@/shared/components/ErrorView';
import { EmptyState } from '@/shared/components/EmptyState';
import { Badge } from '@/shared/components/Badge';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useDoctors } from '@/modules/consultation/hooks/useConsultation';
import { Doctor } from '@/data/generators/doctors';
import { formatCurrency } from '@/shared/utils/format';
import { ConsultationStackParamList } from '@/app/navigation/types';

const SPECIALIZATIONS = [
  'Ayurveda General', 'Panchakarma', 'Kayachikitsa', 'Rasayana', 'Swasthavritta',
];
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune'];

const DoctorCard = memo(function DoctorCard({
  doctor,
  onPress,
}: {
  doctor: Doctor;
  onPress: (id: string) => void;
}) {
  const { colors, typography, spacing } = useTheme();

  return (
    <Card style={{ marginBottom: spacing.sm }}>
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${doctor.name}, ${doctor.specialization}, rating ${doctor.rating}`}>
        <Text style={[typography.h3, { color: colors.text }]} onPress={() => onPress(doctor.id)}>
          {doctor.name}
        </Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary, marginTop: 4 }]}>
          {doctor.specialization} · {doctor.city}
        </Text>
        <View style={styles.row}>
          <Text style={[typography.bodySmall, { color: colors.text }]}>
            ⭐ {doctor.rating} ({doctor.reviewCount})
          </Text>
          <Text style={[typography.label, { color: colors.primary }]}>
            {formatCurrency(doctor.consultationFee)}
          </Text>
        </View>
        <View style={styles.tags}>
          <Badge label={`${doctor.experience}y exp`} />
          {doctor.availableToday && <Badge label="Available Today" color={colors.success} />}
        </View>
      </View>
    </Card>
  );
});

export function DoctorListScreen() {
  const { t } = useTranslation();
  const { colors, spacing, typography } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<ConsultationStackParamList>>();
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [city, setCity] = useState('');
  const debouncedSearch = useDebounce(search);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      specialization: specialization || undefined,
      city: city || undefined,
    }),
    [debouncedSearch, specialization, city],
  );

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } =
    useDoctors(filters);

  const doctors = useMemo(
    () => data?.pages.flatMap(page => page.data) ?? [],
    [data],
  );

  const handlePress = useCallback(
    (id: string) => navigation.navigate('DoctorDetail', { doctorId: id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Doctor }) => (
      <DoctorCard doctor={item} onPress={handlePress} />
    ),
    [handlePress],
  );

  const keyExtractor = useCallback((item: Doctor) => item.id, []);

  if (isLoading) return <LoadingSpinner message={t('common.loading')} />;
  if (isError) return <ErrorView message={(error as Error).message} onRetry={refetch} />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.md }}>
        <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.sm }]}>
          {t('consultation.title')}
        </Text>
        <Pressable onPress={() => navigation.navigate('UpcomingConsultations')} style={{ marginBottom: spacing.sm }}>
          <Text style={[typography.label, { color: colors.primary }]}>
            📅 {t('consultation.upcoming')}
          </Text>
        </Pressable>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder={t('common.search')}
        />
        <View style={styles.filters}>
          {SPECIALIZATIONS.map(spec => (
            <FilterChip
              key={spec}
              label={spec.split(' ')[0]}
              selected={specialization === spec}
              onPress={() => setSpecialization(specialization === spec ? '' : spec)}
            />
          ))}
        </View>
        <View style={styles.filters}>
          {CITIES.map(c => (
            <FilterChip
              key={c}
              label={c}
              selected={city === c}
              onPress={() => setCity(city === c ? '' : c)}
            />
          ))}
        </View>
      </View>

      <FlashList
        data={doctors}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState title={t('common.noResults')} />
        }
        ListFooterComponent={
          isFetchingNextPage ? <LoadingSpinner /> : null
        }
        contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  tags: { flexDirection: 'row', gap: 8, marginTop: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
});
