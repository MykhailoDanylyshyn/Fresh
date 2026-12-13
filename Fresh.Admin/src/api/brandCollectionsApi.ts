import { apiClient } from './axiosInstance';
import type { BrandCollectionDto } from '../types/brandCollection';

export const brandCollectionsApi = {
    // Отримати всі колекції
    getAll: async (): Promise<BrandCollectionDto[]> => {
        const { data } = await apiClient.get<BrandCollectionDto[]>(
            '/BrandCollection'
        );

        return data;
    },

    // Отримати колекцію за ID
    getById: async (id: number): Promise<BrandCollectionDto> => {
        const { data } = await apiClient.get<BrandCollectionDto>(
            `/BrandCollection/${id}`
        );

        return data;
    },

    // Створити колекцію
    create: async (
        collection: Omit<BrandCollectionDto, 'brandCollectionId'>
    ): Promise<BrandCollectionDto> => {
        const { data } = await apiClient.post<BrandCollectionDto>(
            '/BrandCollection',
            collection
        );

        return data;
    },

    // Оновити колекцію
    update: async (
        id: number,
        collection: BrandCollectionDto
    ): Promise<void> => {
        await apiClient.put(`/BrandCollection/${id}`, collection);
    },

    // Видалити колекцію
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/BrandCollection/${id}`);
    },

    // Додати бренд до колекції
    addBrand: async (
        collectionId: number,
        brandId: number
    ): Promise<void> => {
        await apiClient.post(
            `/BrandCollection/${collectionId}/brands/${brandId}`
        );
    },

    // Видалити бренд із колекції
    removeBrand: async (
        collectionId: number,
        brandId: number
    ): Promise<void> => {
        await apiClient.delete(
            `/BrandCollection/${collectionId}/brands/${brandId}`
        );
    },
};