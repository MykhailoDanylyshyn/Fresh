import { apiClient } from './axiosInstance';
import type { BrandDto } from '../types/brands';

export const brandsApi = {
  getAll: async (): Promise<BrandDto[]> => {
    const { data } = await apiClient.get<BrandDto[]>('/Brand');
    return data;
  },

  getById: async (id: number): Promise<BrandDto> => {
    const { data } = await apiClient.get<BrandDto>(`/Brand/${id}`);
    return data;
  },
};