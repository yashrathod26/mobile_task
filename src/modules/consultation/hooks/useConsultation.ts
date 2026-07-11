import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/core/api/client';
import { PaginatedResponse } from '@/core/api/types';
import { Doctor } from '@/data/generators/doctors';
import { TimeSlot } from '@/data/generators/doctors';
import { Booking } from '@/core/api/mockServer';
import { syncQueue } from '@/core/sync/syncQueue';
import { useBookingStore } from '@/modules/consultation/store/bookingStore';
import NetInfo from '@react-native-community/netinfo';

interface DoctorFilters {
  search?: string;
  specialization?: string;
  city?: string;
  minRating?: number;
}

export function useDoctors(filters: DoctorFilters) {
  return useInfiniteQuery({
    queryKey: ['doctors', filters],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        pageSize: '20',
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.specialization ? { specialization: filters.specialization } : {}),
        ...(filters.city ? { city: filters.city } : {}),
        ...(filters.minRating ? { minRating: String(filters.minRating) } : {}),
      });
      return apiClient<PaginatedResponse<Doctor>>(`/doctors?${params}`);
    },
    getNextPageParam: lastPage =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: ['doctor', id],
    queryFn: () => apiClient<Doctor>(`/doctors/${id}`),
    enabled: !!id,
  });
}

export function useDoctorSlots(doctorId: string, date: string) {
  return useQuery({
    queryKey: ['slots', doctorId, date],
    queryFn: () =>
      apiClient<TimeSlot[]>(`/doctors/${doctorId}/slots?date=${date}`),
    enabled: !!doctorId,
    staleTime: 60 * 1000,
  });
}

export function useBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiClient<Booking[]>('/bookings'),
    staleTime: 30 * 1000,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const addLocalBooking = useBookingStore(s => s.addLocalBooking);

  return useMutation({
    mutationFn: async (data: {
      doctorId: string;
      slotId: string;
      startTime: string;
      endTime: string;
      doctorName: string;
    }) => {
      const netState = await NetInfo.fetch();

      if (!netState.isConnected) {
        const localBooking: Booking = {
          id: `local-${Date.now()}`,
          doctorId: data.doctorId,
          doctorName: data.doctorName,
          slotId: data.slotId,
          startTime: data.startTime,
          endTime: data.endTime,
          status: 'pending_sync',
          createdAt: new Date().toISOString(),
        };
        addLocalBooking(localBooking);
        syncQueue.enqueue('CREATE_BOOKING', data);
        return localBooking;
      }

      return apiClient<Booking>('/bookings', {
        method: 'POST',
        body: data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  const cancelLocalBooking = useBookingStore(s => s.cancelLocalBooking);

  return useMutation({
    mutationFn: async (booking: { id: string; slotId: string }) => {
      const netState = await NetInfo.fetch();

      if (!netState.isConnected) {
        if (booking.id.startsWith('local-')) {
          cancelLocalBooking(booking.id);
          syncQueue.enqueue('CANCEL_BOOKING', { slotId: booking.slotId });
        } else {
          queryClient.setQueryData<Booking[]>(['bookings'], old =>
            old?.filter(b => b.id !== booking.id) ?? [],
          );
          syncQueue.enqueue('CANCEL_BOOKING', { bookingId: booking.id });
        }
        return { success: true };
      }

      if (booking.id.startsWith('local-')) {
        cancelLocalBooking(booking.id);
        syncQueue.enqueue('CANCEL_BOOKING', { slotId: booking.slotId });
        return { success: true };
      }

      return apiClient(`/bookings/${booking.id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
  });
}
