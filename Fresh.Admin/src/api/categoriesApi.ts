import { apiClient } from './axiosInstance';
import type { CategoryDto } from '../types/category';

export const categoriesApi = {
    // Отримати всі категорії
    getAll: async (): Promise<CategoryDto[]> => {
        const { data } = await apiClient.get<CategoryDto[]>('/Category');
        return data;
    },

    // Отримати категорію за ID
    getById: async (id: number): Promise<CategoryDto> => {
        const { data } = await apiClient.get<CategoryDto>(`/Category/${id}`);
        return data;
    },

    // Створити категорію
    create: async (
        category: Omit<CategoryDto, 'categoryId'>
    ): Promise<CategoryDto> => {
        const { data } = await apiClient.post<CategoryDto>(
            '/Category',
            category
        );
        return data;
    },

    // Оновити категорію
    update: async (
        id: number,
        category: CategoryDto
    ): Promise<void> => {
        await apiClient.put(`/Category/${id}`, category);
    },

    // Видалити категорію
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/Category/${id}`);
    },
};