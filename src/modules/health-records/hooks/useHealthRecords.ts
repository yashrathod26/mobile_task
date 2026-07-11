import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/core/api/client';
import { PaginatedResponse } from '@/core/api/types';
import {
  GroupBy,
  GroupedRecords,
  HealthRecord,
  HealthRecordType,
} from '@/data/generators/healthRecords';

interface RecordFilters {
  search?: string;
  type?: HealthRecordType;
  tag?: string;
  groupBy?: GroupBy;
}

export function useHealthRecords(filters: RecordFilters) {
  return useQuery({
    queryKey: ['health-records', filters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: '1',
        pageSize: '50',
        groupBy: filters.groupBy ?? 'none',
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.tag ? { tag: filters.tag } : {}),
      });
      const result = await apiClient<PaginatedResponse<HealthRecord> | GroupedRecords[]>(
        `/health-records?${params}`,
      );
      return result;
    },
    staleTime: 5 * 60 * 1000,
  });
}
