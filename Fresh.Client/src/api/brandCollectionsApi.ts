import { apiClient } from './axiosInstance';
import type { BrandCollectionDto } from '../types/brands.ts';

export const brandCollectionsApi = {
  // Отримання всіх колекцій брендів
  getAll: async (): Promise<BrandCollectionDto[]> => {
    const { data } = await apiClient.get<BrandCollectionDto[]>(
      '/BrandCollection'
    );
    return data;
  },

  // Отримання колекції за ідентифікатором
  getById: async (id: number): Promise<BrandCollectionDto> => {
    const { data } = await apiClient.get<BrandCollectionDto>(
      `/BrandCollection/${id}`
    );
    return data;
  },
};