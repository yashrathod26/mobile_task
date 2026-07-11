import { registerMockHandler } from '@/core/api/client';
import { ApiError, PaginatedResponse } from '@/core/api/types';
import {
  Doctor,
  generateDoctor,
  generateSlots,
  TOTAL_DOCTORS,
  TimeSlot,
} from '@/data/generators/doctors';
import {
  generateProduct,
  Product,
  sortProducts,
  SortOption,
  TOTAL_PRODUCTS,
} from '@/data/generators/products';
import {
  generateHealthRecord,
  GroupBy,
  HealthRecord,
  HealthRecordType,
  groupRecords,
  TOTAL_HEALTH_RECORDS,
} from '@/data/generators/healthRecords';
import { getJSON, setJSON, StorageKeys } from '@/core/storage/storage';

export interface Booking {
  id: string;
  doctorId: string;
  doctorName: string;
  slotId: string;
  startTime: string;
  endTime: string;
  status: 'confirmed' | 'cancelled' | 'pending_sync';
  createdAt: string;
}

const bookedSlots = new Set<string>();

function getBookings(): Booking[] {
  const raw = getJSON<unknown>(StorageKeys.BOOKINGS, []);
  if (!Array.isArray(raw)) return [];
  return raw as Booking[];
}

function saveBookings(bookings: Booking[]) {
  setJSON(StorageKeys.BOOKINGS, bookings);
}

function migrateBookingsStorage() {
  const raw = getJSON<unknown>(StorageKeys.BOOKINGS, null);
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'state' in raw) {
    setJSON(StorageKeys.BOOKINGS, []);
  }
}

function hydrateBookedSlots() {
  bookedSlots.clear();
  for (const booking of getBookings()) {
    if (booking.status !== 'cancelled') {
      bookedSlots.add(booking.slotId);
    }
  }
}

function cancelBookingByIdOrSlot(idOrSlot: string): boolean {
  const bookings = getBookings();
  const booking =
    bookings.find(b => b.id === idOrSlot && b.status !== 'cancelled') ??
    bookings.find(b => b.slotId === idOrSlot && b.status !== 'cancelled');
  if (!booking) return false;
  booking.status = 'cancelled';
  bookedSlots.delete(booking.slotId);
  saveBookings(bookings);
  return true;
}

function parseQuery(path: string): URLSearchParams {
  const queryStart = path.indexOf('?');
  if (queryStart === -1) return new URLSearchParams();
  return new URLSearchParams(path.slice(queryStart + 1));
}

function getPath(path: string): string {
  const queryStart = path.indexOf('?');
  return queryStart === -1 ? path : path.slice(0, queryStart);
}

export function setupMockApi() {
  migrateBookingsStorage();
  hydrateBookedSlots();

  registerMockHandler(async (path, options) => {
    const cleanPath = getPath(path);
    const params = parseQuery(path);
    const method = options.method ?? 'GET';

    // Doctors listing
    if (cleanPath === '/doctors' && method === 'GET') {
      const page = parseInt(params.get('page') ?? '1', 10);
      const pageSize = parseInt(params.get('pageSize') ?? '20', 10);
      const search = (params.get('search') ?? '').toLowerCase();
      const specialization = params.get('specialization') ?? '';
      const city = params.get('city') ?? '';
      const minRating = parseFloat(params.get('minRating') ?? '0');

      let filtered: Doctor[] = [];
      for (let i = 0; i < TOTAL_DOCTORS; i++) {
        const doc = generateDoctor(i);
        if (search && !doc.name.toLowerCase().includes(search) &&
            !doc.specialization.toLowerCase().includes(search)) continue;
        if (specialization && doc.specialization !== specialization) continue;
        if (city && doc.city !== city) continue;
        if (doc.rating < minRating) continue;
        filtered.push(doc);
      }

      const start = (page - 1) * pageSize;
      const data = filtered.slice(start, start + pageSize);

      const response: PaginatedResponse<Doctor> = {
        data,
        total: filtered.length,
        page,
        pageSize,
        hasMore: start + pageSize < filtered.length,
      };
      return response;
    }

    // Doctor slots (must be before /doctors/:id — otherwise /slots is swallowed)
    if (cleanPath.endsWith('/slots') && method === 'GET') {
      const parts = cleanPath.split('/');
      const doctorId = parts[2];
      const dateStr = params.get('date') ?? new Date().toISOString();
      const slots = generateSlots(doctorId, new Date(dateStr));

      return slots.map(slot => ({
        ...slot,
        isBooked: slot.isBooked || bookedSlots.has(slot.id),
      }));
    }

    // Doctor detail
    if (cleanPath.startsWith('/doctors/') && method === 'GET') {
      const id = cleanPath.split('/')[2];
      const index = parseInt(id.replace('doc-', ''), 10);
      if (isNaN(index) || index < 0 || index >= TOTAL_DOCTORS) {
        throw new ApiError('Doctor not found', 404);
      }
      return generateDoctor(index);
    }

    // Book consultation
    if (cleanPath === '/bookings' && method === 'POST') {
      const body = options.body as {
        doctorId: string;
        slotId: string;
        startTime: string;
        endTime: string;
      };

      if (bookedSlots.has(body.slotId)) {
        throw new ApiError('Slot already booked', 409);
      }

      if (new Date(body.startTime).getTime() < Date.now()) {
        throw new ApiError('Slot has expired', 410);
      }

      bookedSlots.add(body.slotId);
      const doctorIndex = parseInt(body.doctorId.replace('doc-', ''), 10);
      const doctor = generateDoctor(doctorIndex);

      const booking: Booking = {
        id: `booking-${Date.now()}`,
        doctorId: body.doctorId,
        doctorName: doctor.name,
        slotId: body.slotId,
        startTime: body.startTime,
        endTime: body.endTime,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      const bookings = getBookings();
      bookings.push(booking);
      saveBookings(bookings);
      return booking;
    }

    // Get bookings
    if (cleanPath === '/bookings' && method === 'GET') {
      return getBookings().filter(b => b.status !== 'cancelled');
    }

    // Cancel booking (by booking id or slot id)
    if (cleanPath.startsWith('/bookings/') && method === 'DELETE') {
      const idOrSlot = cleanPath.split('/')[2];
      cancelBookingByIdOrSlot(idOrSlot);
      return { success: true };
    }

    // Products
    if (cleanPath === '/products' && method === 'GET') {
      const page = parseInt(params.get('page') ?? '1', 10);
      const pageSize = parseInt(params.get('pageSize') ?? '20', 10);
      const search = (params.get('search') ?? '').toLowerCase();
      const category = params.get('category') ?? '';
      const brand = params.get('brand') ?? '';
      const inStockOnly = params.get('inStock') === 'true';
      const sort = (params.get('sort') ?? 'rating') as SortOption;
      const minPrice = parseInt(params.get('minPrice') ?? '0', 10);
      const maxPrice = parseInt(params.get('maxPrice') ?? '99999', 10);

      let filtered: Product[] = [];
      for (let i = 0; i < TOTAL_PRODUCTS; i++) {
        const prod = generateProduct(i);
        if (search && !prod.name.toLowerCase().includes(search) &&
            !prod.description.toLowerCase().includes(search)) continue;
        if (category && prod.category !== category) continue;
        if (brand && prod.brand !== brand) continue;
        if (inStockOnly && !prod.inStock) continue;
        if (prod.price < minPrice || prod.price > maxPrice) continue;
        filtered.push(prod);
      }

      const sorted = sortProducts(filtered, sort);
      const start = (page - 1) * pageSize;
      const data = sorted.slice(start, start + pageSize);

      return {
        data,
        total: sorted.length,
        page,
        pageSize,
        hasMore: start + pageSize < sorted.length,
      } as PaginatedResponse<Product>;
    }

    // Product detail
    if (cleanPath.startsWith('/products/') && method === 'GET') {
      const id = cleanPath.split('/')[2];
      const index = parseInt(id.replace('prod-', ''), 10);
      if (isNaN(index) || index < 0 || index >= TOTAL_PRODUCTS) {
        throw new Error('Product not found');
      }
      return generateProduct(index);
    }

    // Health records
    if (cleanPath === '/health-records' && method === 'GET') {
      const page = parseInt(params.get('page') ?? '1', 10);
      const pageSize = parseInt(params.get('pageSize') ?? '30', 10);
      const search = (params.get('search') ?? '').toLowerCase();
      const type = params.get('type') as HealthRecordType | null;
      const tag = params.get('tag') ?? '';
      const groupBy = (params.get('groupBy') ?? 'none') as GroupBy;

      let filtered: HealthRecord[] = [];
      for (let i = 0; i < TOTAL_HEALTH_RECORDS; i++) {
        const record = generateHealthRecord(i);
        if (search && !record.title.toLowerCase().includes(search) &&
            !record.description.toLowerCase().includes(search)) continue;
        if (type && record.type !== type) continue;
        if (tag && !record.tags.includes(tag)) continue;
        filtered.push(record);
      }

      filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      if (groupBy !== 'none') {
        return groupRecords(filtered, groupBy);
      }

      const start = (page - 1) * pageSize;
      const data = filtered.slice(start, start + pageSize);

      return {
        data,
        total: filtered.length,
        page,
        pageSize,
        hasMore: start + pageSize < filtered.length,
      } as PaginatedResponse<HealthRecord>;
    }

    throw new Error(`Unknown endpoint: ${cleanPath}`);
  });
}
