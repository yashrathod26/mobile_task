import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ErrorView } from '@/shared/components/ErrorView';
import { Badge } from '@/shared/components/Badge';
import {
  useDoctor,
  useDoctorSlots,
  useCreateBooking,
} from '@/modules/consultation/hooks/useConsultation';
import { formatCurrency, formatTime, isSlotExpired } from '@/shared/utils/format';
import { TimeSlot } from '@/data/generators/doctors';
import { ConsultationStackParamList } from '@/app/navigation/types';
import { ApiError } from '@/core/api/types';

export function DoctorDetailScreen() {
  const { t } = useTranslation();
  const { colors, typography, spacing } = useTheme();
  const { showToast } = useToast();
  const route = useRoute<RouteProp<ConsultationStackParamList, 'DoctorDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<ConsultationStackParamList>>();
  const { doctorId } = route.params;
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const today = useMemo(() => new Date().toISOString(), []);

  const { data: doctor, isLoading, isError, error, refetch } = useDoctor(doctorId);
  const { data: slots, isLoading: slotsLoading } = useDoctorSlots(doctorId, today);
  const createBooking = useCreateBooking();

  const availableSlots = useMemo(
    () => slots?.filter(s => !s.isBooked && !isSlotExpired(s.startTime)) ?? [],
    [slots],
  );

  const handleBook = useCallback(async () => {
    if (!selectedSlot || !doctor) return;

    try {
      await createBooking.mutateAsync({
        doctorId: doctor.id,
        doctorName: doctor.name,
        slotId: selectedSlot.id,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
      });
      showToast(t('consultation.bookingConfirmed'), 'success');
      navigation.navigate('UpcomingConsultations');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === 409) {
          showToast(t('consultation.slotConflict'), 'error');
        } else if (err.statusCode === 410) {
          showToast(t('consultation.slotExpired'), 'error');
        } else {
          showToast(err.message, 'error');
        }
      } else {
        showToast((err as Error).message, 'error');
      }
    }
  }, [selectedSlot, doctor, createBooking, showToast, t, navigation]);

  if (isLoading) return <LoadingSpinner />;
  if (isError || !doctor) return <ErrorView message={(error as Error)?.message ?? 'Not found'} onRetry={refetch} />;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.md }}>
        <Card>
          <Text style={[typography.h2, { color: colors.text }]}>{doctor.name}</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4 }]}>
            {doctor.specialization}
          </Text>
          <View style={styles.meta}>
            <Badge label={`⭐ ${doctor.rating}`} />
            <Badge label={`${doctor.experience}y`} />
            <Badge label={doctor.city} />
          </View>
          <Text style={[typography.h3, { color: colors.primary, marginTop: spacing.sm }]}>
            {formatCurrency(doctor.consultationFee)}
          </Text>
          <Text style={[typography.body, { color: colors.text, marginTop: spacing.md }]}>
            {doctor.about}
          </Text>
        </Card>

        <Text style={[typography.h3, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm }]}>
          {t('consultation.availableSlots')}
        </Text>

        {slotsLoading ? (
          <LoadingSpinner />
        ) : availableSlots.length === 0 ? (
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {t('common.noResults')}
          </Text>
        ) : (
          <View style={styles.slots}>
            {availableSlots.map(slot => (
              <Pressable
                key={slot.id}
                onPress={() => setSelectedSlot(slot)}
                style={[
                  styles.slot,
                  {
                    backgroundColor:
                      selectedSlot?.id === slot.id ? colors.primary : colors.surfaceVariant,
                    borderColor: colors.border,
                    borderRadius: 8,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedSlot?.id === slot.id }}
                accessibilityLabel={`Slot at ${formatTime(slot.startTime)}`}>
                <Text
                  style={{
                    color: selectedSlot?.id === slot.id ? colors.textInverse : colors.text,
                  }}>
                  {formatTime(slot.startTime)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <Button
          title={t('consultation.bookNow')}
          onPress={handleBook}
          disabled={!selectedSlot}
          loading={createBooking.isPending}
          style={{ marginTop: spacing.lg }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  meta: { flexDirection: 'row', gap: 8, marginTop: 12 },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1 },
});
