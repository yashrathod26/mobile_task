import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getJSON, setJSON, StorageKeys } from '@/core/storage/storage';
import { Booking } from '@/core/api/mockServer';

const zustandStorage = {
  getItem: (name: string) => {
    const value = getJSON<unknown>(name, null);
    return value ? JSON.stringify(value) : null;
  },
  setItem: (name: string, value: string) => {
    setJSON(name, JSON.parse(value));
  },
  removeItem: (name: string) => {
    setJSON(name, null);
  },
};

interface BookingState {
  localBookings: Booking[];
  addLocalBooking: (booking: Booking) => void;
  cancelLocalBooking: (id: string) => void;
  removeLocalBookingBySlotId: (slotId: string) => void;
  getUpcoming: () => Booking[];
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      localBookings: [],
      addLocalBooking: booking =>
        set(state => ({
          localBookings: [...state.localBookings, booking],
        })),
      cancelLocalBooking: id =>
        set(state => ({
          localBookings: state.localBookings.map(b =>
            b.id === id ? { ...b, status: 'cancelled' as const } : b,
          ),
        })),
      removeLocalBookingBySlotId: slotId =>
        set(state => ({
          localBookings: state.localBookings.filter(b => b.slotId !== slotId),
        })),
      getUpcoming: () =>
        get().localBookings.filter(
          b => b.status !== 'cancelled' && new Date(b.startTime) > new Date(),
        ),
    }),
    {
      name: StorageKeys.LOCAL_BOOKINGS,
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
