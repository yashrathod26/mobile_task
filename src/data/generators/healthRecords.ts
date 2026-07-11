export type HealthRecordType =
  | 'lab_report'
  | 'prescription'
  | 'consultation'
  | 'vaccination'
  | 'allergy';

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'pdf';
  url: string;
  thumbnailColor: string;
}

export interface HealthRecord {
  id: string;
  type: HealthRecordType;
  title: string;
  description: string;
  date: string;
  doctorName?: string;
  tags: string[];
  attachments: Attachment[];
}

const RECORD_TITLES: Record<HealthRecordType, string[]> = {
  lab_report: ['Blood Test', 'Liver Function', 'Thyroid Panel', 'Urine Analysis', 'CBC Report'],
  prescription: ['Ayurvedic Prescription', 'Herbal Medicine Rx', 'Diet Plan Rx', 'Panchakarma Rx'],
  consultation: ['General Checkup', 'Follow-up Visit', 'Panchakarma Consult', 'Dosha Analysis'],
  vaccination: ['Hepatitis B', 'Tetanus', 'Influenza', 'COVID-19 Booster'],
  allergy: ['Pollen Allergy', 'Food Allergy', 'Drug Sensitivity', 'Dust Mite Allergy'],
};

const DOCTORS = ['Dr. Sharma', 'Dr. Patel', 'Dr. Iyer', 'Dr. Reddy', 'Dr. Nair'];
const TAGS = ['routine', 'urgent', 'follow-up', 'preventive', 'chronic', 'acute'];
const COLORS = ['#FFCDD2', '#C8E6C9', '#BBDEFB', '#FFF9C4', '#E1BEE7'];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const TYPES: HealthRecordType[] = [
  'lab_report', 'prescription', 'consultation', 'vaccination', 'allergy',
];

export function generateHealthRecord(index: number): HealthRecord {
  const rand = seededRandom(index + 200);
  const type = TYPES[Math.floor(rand() * TYPES.length)];
  const titles = RECORD_TITLES[type];
  const title = titles[Math.floor(rand() * titles.length)];

  const daysAgo = Math.floor(rand() * 1825);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  const hasAttachments = rand() > 0.4;
  const attachments: Attachment[] = hasAttachments
    ? Array.from({ length: Math.floor(rand() * 3) + 1 }, (_, i) => ({
        id: `att-${index}-${i}`,
        name: `document-${i + 1}.${rand() > 0.5 ? 'pdf' : 'jpg'}`,
        type: rand() > 0.5 ? 'pdf' as const : 'image' as const,
        url: `https://placeholder.amrut.com/${index}/${i}`,
        thumbnailColor: COLORS[Math.floor(rand() * COLORS.length)],
      }))
    : [];

  const numTags = Math.floor(rand() * 3) + 1;
  const tags = Array.from({ length: numTags }, () =>
    TAGS[Math.floor(rand() * TAGS.length)],
  );

  return {
    id: `record-${index}`,
    type,
    title,
    description: `${title} recorded on ${date.toLocaleDateString('en-IN')}.`,
    date: date.toISOString(),
    doctorName: type !== 'allergy' ? DOCTORS[Math.floor(rand() * DOCTORS.length)] : undefined,
    tags: [...new Set(tags)],
    attachments,
  };
}

export const TOTAL_HEALTH_RECORDS = 10000;

export function generateHealthRecords(count = TOTAL_HEALTH_RECORDS): HealthRecord[] {
  return Array.from({ length: count }, (_, i) => generateHealthRecord(i));
}

export type GroupBy = 'none' | 'month' | 'year';

export interface GroupedRecords {
  key: string;
  records: HealthRecord[];
}

export function groupRecords(records: HealthRecord[], groupBy: GroupBy): GroupedRecords[] {
  if (groupBy === 'none') {
    return [{ key: 'all', records }];
  }

  const groups = new Map<string, HealthRecord[]>();

  for (const record of records) {
    const date = new Date(record.date);
    const key =
      groupBy === 'month'
        ? `${date.toLocaleString('en-IN', { month: 'long' })} ${date.getFullYear()}`
        : `${date.getFullYear()}`;

    const existing = groups.get(key) ?? [];
    existing.push(record);
    groups.set(key, existing);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, recs]) => ({ key, records: recs }));
}
