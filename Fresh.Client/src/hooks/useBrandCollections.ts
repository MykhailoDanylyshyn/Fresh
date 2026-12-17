import { useQuery } from '@tanstack/react-query';
import { brandCollectionsApi } from '../api/brandCollectionsApi';

export const BRAND_COLLECTIONS_QUERY_KEY = ['brandCollections'] as const;

// Отримання всіх колекцій брендів
export const useBrandCollections = () => {
  return useQuery({
    queryKey: BRAND_COLLECTIONS_QUERY_KEY,
    queryFn: brandCollectionsApi.getAll,
  });
};

// Отримання колекції за ідентифікатором
export const useBrandCollection = (id?: number) => {
  return useQuery({
    queryKey: [...BRAND_COLLECTIONS_QUERY_KEY, id],
    queryFn: () => brandCollectionsApi.getById(id!),
    enabled: Boolean(id),
  });
};