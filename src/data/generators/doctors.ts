const FIRST_NAMES = [
  'Aarav', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Meera', 'Arjun', 'Kavya',
  'Dev', 'Sneha', 'Rajesh', 'Pooja', 'Suresh', 'Lakshmi', 'Ganesh', 'Divya',
];
const LAST_NAMES = [
  'Sharma', 'Patel', 'Reddy', 'Iyer', 'Nair', 'Gupta', 'Singh', 'Joshi',
  'Rao', 'Menon', 'Pillai', 'Desai', 'Verma', 'Agarwal', 'Mishra', 'Dubey',
];
const SPECIALIZATIONS = [
  'Ayurveda General', 'Panchakarma', 'Kayachikitsa', 'Shalya Tantra',
  'Dravyaguna', 'Rasayana', 'Swasthavritta', 'Prasuti Tantra',
  'Kaumarbhritya', 'Shalakya Tantra',
];
const CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Jaipur',
  'Ahmedabad', 'Kolkata', 'Lucknow', 'Indore', 'Bhopal', 'Nagpur', 'Kochi',
];

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  reviewCount: number;
  city: string;
  consultationFee: number;
  languages: string[];
  about: string;
  availableToday: boolean;
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateDoctor(index: number): Doctor {
  const rand = seededRandom(index + 42);
  const firstName = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
  const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
  const spec = SPECIALIZATIONS[Math.floor(rand() * SPECIALIZATIONS.length)];
  const city = CITIES[Math.floor(rand() * CITIES.length)];
  const experience = Math.floor(rand() * 30) + 2;
  const rating = Math.round((3.5 + rand() * 1.5) * 10) / 10;

  return {
    id: `doc-${index}`,
    name: `Dr. ${firstName} ${lastName}`,
    specialization: spec,
    experience,
    rating,
    reviewCount: Math.floor(rand() * 500) + 10,
    city,
    consultationFee: Math.floor(rand() * 1500) + 300,
    languages: rand() > 0.5 ? ['Hindi', 'English'] : ['Hindi', 'English', 'Sanskrit'],
    about: `Experienced ${spec} practitioner with ${experience} years of expertise in traditional Ayurvedic medicine.`,
    availableToday: rand() > 0.3,
  };
}

export const TOTAL_DOCTORS = 5000;

export function generateDoctors(count = TOTAL_DOCTORS): Doctor[] {
  return Array.from({ length: count }, (_, i) => generateDoctor(i));
}

export interface TimeSlot {
  id: string;
  doctorId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export function generateSlots(doctorId: string, date: Date): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const baseDate = new Date(date);

  if (isToday) {
    baseDate.setTime(now.getTime());
    const mins = baseDate.getMinutes();
    const addMinutes = mins % 30 === 0 ? 30 : 30 - (mins % 30);
    baseDate.setMinutes(mins + addMinutes, 0, 0);
  } else {
    baseDate.setHours(9, 0, 0, 0);
  }

  for (let i = 0; i < 16; i++) {
    const start = new Date(baseDate);
    start.setMinutes(start.getMinutes() + i * 30);
    const end = new Date(start);
    end.setMinutes(end.getMinutes() + 30);

    const rand = seededRandom(parseInt(doctorId.replace('doc-', ''), 10) + i);
    slots.push({
      id: `slot-${doctorId}-${i}`,
      doctorId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: rand() > 0.7,
    });
  }

  return slots;
}
