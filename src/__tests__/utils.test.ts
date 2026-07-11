import { paginate, isSlotExpired, formatCurrency } from '@/shared/utils/format';
import { sortProducts, generateProduct } from '@/data/generators/products';
import { generateDoctor } from '@/data/generators/doctors';
import { groupRecords, generateHealthRecord } from '@/data/generators/healthRecords';

describe('format utilities', () => {
  it('formats currency in INR', () => {
    expect(formatCurrency(1500)).toContain('1,500');
  });

  it('paginates items correctly', () => {
    const items = [1, 2, 3, 4, 5];
    expect(paginate(items, 1, 2)).toEqual([1, 2]);
    expect(paginate(items, 2, 2)).toEqual([3, 4]);
    expect(paginate(items, 3, 2)).toEqual([5]);
  });

  it('detects expired slots', () => {
    const past = new Date(Date.now() - 60000).toISOString();
    const future = new Date(Date.now() + 60000).toISOString();
    expect(isSlotExpired(past)).toBe(true);
    expect(isSlotExpired(future)).toBe(false);
  });
});

describe('product generators', () => {
  it('generates consistent products by index', () => {
    const p1 = generateProduct(0);
    const p2 = generateProduct(0);
    expect(p1.id).toBe(p2.id);
    expect(p1.name).toBe(p2.name);
  });

  it('sorts products by price ascending', () => {
    const products = [generateProduct(1), generateProduct(2), generateProduct(3)];
    const sorted = sortProducts(products, 'price_asc');
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].price).toBeGreaterThanOrEqual(sorted[i - 1].price);
    }
  });
});

describe('doctor generators', () => {
  it('generates doctors with required fields', () => {
    const doctor = generateDoctor(42);
    expect(doctor.id).toBe('doc-42');
    expect(doctor.name).toContain('Dr.');
    expect(doctor.rating).toBeGreaterThanOrEqual(3.5);
    expect(doctor.consultationFee).toBeGreaterThan(0);
  });
});

describe('health record generators', () => {
  it('groups records by year', () => {
    const records = [generateHealthRecord(0), generateHealthRecord(1)];
    const grouped = groupRecords(records, 'year');
    expect(grouped.length).toBeGreaterThan(0);
    expect(grouped[0].records.length).toBeGreaterThan(0);
  });
});
