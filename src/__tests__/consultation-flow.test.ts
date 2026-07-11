import { apiClient } from '@/core/api/client';
import { setupMockApi, Booking } from '@/core/api/mockServer';
import { TimeSlot } from '@/data/generators/doctors';
import { ApiError } from '@/core/api/types';
import { setJSON, StorageKeys } from '@/core/storage/storage';

jest.mock('@/core/config/env', () => ({
  env: {
    API_TIMEOUT_MS: 10000,
    MOCK_FAILURE_RATE: 0,
    MOCK_SLOW_NETWORK_MS: 0,
  },
}));

describe('Consultation booking flow', () => {
  beforeEach(() => {
    setJSON(StorageKeys.BOOKINGS, []);
    setupMockApi();
  });

  it('returns slots array (not doctor object) from /doctors/:id/slots', async () => {
    const slots = await apiClient<TimeSlot[]>('/doctors/doc-0/slots');
    expect(Array.isArray(slots)).toBe(true);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toHaveProperty('startTime');
    expect(slots[0]).toHaveProperty('isBooked');
  });

  const findBookableSlot = (slots: TimeSlot[]) => {
    const now = Date.now();
    return slots.find(
      s => !s.isBooked && new Date(s.startTime).getTime() > now,
    );
  };

  it('books a slot and prevents double booking', async () => {
    const slots = await apiClient<TimeSlot[]>('/doctors/doc-0/slots');
    const available = findBookableSlot(slots);
    expect(available).toBeDefined();

    const booking = await apiClient<Booking>('/bookings', {
      method: 'POST',
      body: {
        doctorId: 'doc-0',
        slotId: available!.id,
        startTime: available!.startTime,
        endTime: available!.endTime,
      },
    });
    expect(booking.status).toBe('confirmed');

    await expect(
      apiClient('/bookings', {
        method: 'POST',
        body: {
          doctorId: 'doc-0',
          slotId: available!.id,
          startTime: available!.startTime,
          endTime: available!.endTime,
        },
      }),
    ).rejects.toThrow(ApiError);

    try {
      await apiClient('/bookings', {
        method: 'POST',
        body: {
          doctorId: 'doc-0',
          slotId: available!.id,
          startTime: available!.startTime,
          endTime: available!.endTime,
        },
      });
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).statusCode).toBe(409);
    }
  });

  it('rejects expired slots with 410', async () => {
    await expect(
      apiClient('/bookings', {
        method: 'POST',
        body: {
          doctorId: 'doc-0',
          slotId: 'slot-doc-0-0',
          startTime: '2020-01-01T09:00:00.000Z',
          endTime: '2020-01-01T09:30:00.000Z',
        },
      }),
    ).rejects.toThrow(ApiError);

    try {
      await apiClient('/bookings', {
        method: 'POST',
        body: {
          doctorId: 'doc-0',
          slotId: 'slot-doc-0-0',
          startTime: '2020-01-01T09:00:00.000Z',
          endTime: '2020-01-01T09:30:00.000Z',
        },
      });
    } catch (err) {
      expect((err as ApiError).statusCode).toBe(410);
    }
  });

  it('lists and cancels bookings', async () => {
    const slots = await apiClient<TimeSlot[]>('/doctors/doc-1/slots');
    const slot = findBookableSlot(slots)!;

    const booking = await apiClient<Booking>('/bookings', {
      method: 'POST',
      body: {
        doctorId: 'doc-1',
        slotId: slot.id,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    });

    const bookings = await apiClient<Booking[]>('/bookings');
    expect(bookings.some(b => b.id === booking.id)).toBe(true);

    await apiClient(`/bookings/${booking.id}`, { method: 'DELETE' });

    const afterCancel = await apiClient<Booking[]>('/bookings');
    expect(afterCancel.some(b => b.id === booking.id)).toBe(false);
  });

  it('cancels by slot id for offline sync', async () => {
    const slots = await apiClient<TimeSlot[]>('/doctors/doc-2/slots');
    const slot = findBookableSlot(slots)!;

    await apiClient('/bookings', {
      method: 'POST',
      body: {
        doctorId: 'doc-2',
        slotId: slot.id,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    });

    await apiClient(`/bookings/${slot.id}`, { method: 'DELETE' });

    const bookings = await apiClient<Booking[]>('/bookings');
    expect(bookings.some(b => b.slotId === slot.id)).toBe(false);
  });
});
