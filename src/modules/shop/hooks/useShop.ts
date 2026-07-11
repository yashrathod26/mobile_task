import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/core/api/client';
import { PaginatedResponse } from '@/core/api/types';
import { Product, SortOption } from '@/data/generators/products';

interface ProductFilters {
  search?: string;
  category?: string;
  brand?: string;
  inStock?: boolean;
  sort?: SortOption;
  minPrice?: number;
  maxPrice?: number;
}

export function useProducts(filters: ProductFilters) {
  return useInfiniteQuery({
    queryKey: ['products', filters],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        pageSize: '20',
        sort: filters.sort ?? 'rating',
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.brand ? { brand: filters.brand } : {}),
        ...(filters.inStock ? { inStock: 'true' } : {}),
        ...(filters.minPrice ? { minPrice: String(filters.minPrice) } : {}),
        ...(filters.maxPrice ? { maxPrice: String(filters.maxPrice) } : {}),
      });
      return apiClient<PaginatedResponse<Product>>(`/products?${params}`);
    },
    getNextPageParam: lastPage =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => apiClient<Product>(`/products/${id}`),
    enabled: !!id,
  });
}
