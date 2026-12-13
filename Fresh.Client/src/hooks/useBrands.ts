import { useQuery } from '@tanstack/react-query';
import { brandsApi } from '../api/brandsApi';

export const BRANDS_QUERY_KEY = ['brands'] as const;

export const useBrands = () => {
  return useQuery({
    queryKey: BRANDS_QUERY_KEY,
    queryFn: brandsApi.getAll,
  });
};

export const useBrand = (id?: number) => {
  return useQuery({
    queryKey: [...BRANDS_QUERY_KEY, id],
    queryFn: () => brandsApi.getById(id!),
    enabled: Boolean(id),
  });
};
