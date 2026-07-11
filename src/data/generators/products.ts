const PRODUCT_NAMES = [
  'Ashwagandha Capsules', 'Triphala Churna', 'Brahmi Oil', 'Chyawanprash',
  'Neem Tablets', 'Shatavari Powder', 'Guduchi Extract', 'Arjuna Bark',
  'Turmeric Curcumin', 'Tulsi Drops', 'Amla Juice', 'Giloy Syrup',
  'Kumkumadi Oil', 'Mahanarayan Oil', 'Dashmool Kwath', 'Punarnava Tablets',
  'Boswellia Capsules', 'Shilajit Resin', 'Moringa Powder', 'Haritaki Churna',
];
const CATEGORIES = [
  'Herbs', 'Oils', 'Supplements', 'Churna', 'Syrups', 'Tablets', 'Juices',
];
const BRANDS = [
  'Amrut Ayurveda', 'Himalaya', 'Dabur', 'Patanjali', 'Baidyanath', 'Zandu',
];

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  brand: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  imageColor: string;
  tags: string[];
}

const COLORS = ['#E8F5E9', '#FFF3E0', '#E3F2FD', '#FCE4EC', '#F3E5F5', '#E0F2F1'];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateProduct(index: number): Product {
  const rand = seededRandom(index + 100);
  const baseName = PRODUCT_NAMES[Math.floor(rand() * PRODUCT_NAMES.length)];
  const variant = Math.floor(rand() * 5) + 1;
  const price = Math.floor(rand() * 2000) + 99;
  const discount = Math.floor(rand() * 30) + 5;

  return {
    id: `prod-${index}`,
    name: `${baseName} ${variant * 100}mg`,
    description: `Premium quality ${baseName.toLowerCase()} formulated using traditional Ayurvedic methods.`,
    price,
    originalPrice: Math.floor(price * (1 + discount / 100)),
    category: CATEGORIES[Math.floor(rand() * CATEGORIES.length)],
    brand: BRANDS[Math.floor(rand() * BRANDS.length)],
    rating: Math.round((3 + rand() * 2) * 10) / 10,
    reviewCount: Math.floor(rand() * 1000) + 5,
    inStock: rand() > 0.1,
    imageColor: COLORS[Math.floor(rand() * COLORS.length)],
    tags: ['organic', 'ayurvedic', 'natural'].filter(() => rand() > 0.4),
  };
}

export const TOTAL_PRODUCTS = 20000;

export function generateProducts(count = TOTAL_PRODUCTS): Product[] {
  return Array.from({ length: count }, (_, i) => generateProduct(i));
}

export type SortOption = 'price_asc' | 'price_desc' | 'rating' | 'name';

export function sortProducts(products: Product[], sort: SortOption): Product[] {
  const sorted = [...products];
  switch (sort) {
    case 'price_asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted;
  }
}
