import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { EmptyState } from '@/shared/components/EmptyState';
import { useBookings, useCancelBooking } from '@/modules/consultation/hooks/useConsultation';
import { useBookingStore } from '@/modules/consultation/store/bookingStore';
import { Booking } from '@/core/api/mockServer';
import { formatDate, formatTime } from '@/shared/utils/format';

export function UpcomingConsultationsScreen() {
  const { t } = useTranslation();
  const { colors, typography, spacing } = useTheme();
  const { showToast } = useToast();
  const { data: serverBookings, isLoading } = useBookings();
  const localBookingsRaw = useBookingStore(s => s.localBookings);
  const cancelBooking = useCancelBooking();

  const localBookings = useMemo(
    () =>
      localBookingsRaw.filter(
        b => b.status !== 'cancelled' && new Date(b.startTime) > new Date(),
      ),
    [localBookingsRaw],
  );

  const bookings = useMemo(() => {
    const server = serverBookings ?? [];
    const local = localBookings.filter(
      lb => !server.some(sb => sb.slotId === lb.slotId),
    );
    return [...local, ...server].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
  }, [serverBookings, localBookings]);

  const handleCancel = useCallback(
    async (booking: Booking) => {
      try {
        await cancelBooking.mutateAsync({ id: booking.id, slotId: booking.slotId });
        showToast(t('consultation.bookingCancelled'), 'info');
      } catch {
        showToast('Failed to cancel', 'error');
      }
    },
    [cancelBooking, showToast, t],
  );

  const renderItem = useCallback(
    ({ item }: { item: Booking }) => (
      <Card style={{ marginBottom: spacing.sm }}>
        <Text style={[typography.h3, { color: colors.text }]}>{item.doctorName}</Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary, marginTop: 4 }]}>
          {formatDate(item.startTime)} · {formatTime(item.startTime)} - {formatTime(item.endTime)}
        </Text>
        {item.status === 'pending_sync' && (
          <Text style={[typography.caption, { color: colors.warning, marginTop: 4 }]}>
            Pending sync
          </Text>
        )}
        <Button
          title={t('consultation.cancelBooking')}
          onPress={() => handleCancel(item)}
          variant="outline"
          size="sm"
          style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}
        />
      </Card>
    ),
    [colors, typography, spacing, t, handleCancel],
  );

  if (isLoading) return <LoadingSpinner />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[typography.h2, { color: colors.text, padding: spacing.md }]}>
        {t('consultation.upcoming')}
      </Text>
      <FlashList
        data={bookings}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListEmptyComponent={<EmptyState title={t('common.noResults')} />}
        contentContainerStyle={{ paddingHorizontal: spacing.md }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
