import { apiClient } from './axiosInstance';
import type { BrandDto } from '../types/brand';

// API для роботи з брендами
export const brandsApi = {
    // Отримання всіх брендів
    getAll: async (): Promise<BrandDto[]> => {
        const { data } = await apiClient.get<BrandDto[]>('/Brand');
        return data;
    },

    // Отримання бренду за ID
    getById: async (id: number): Promise<BrandDto> => {
        const { data } = await apiClient.get<BrandDto>(`/Brand/${id}`);
        return data;
    },

    // Створення нового бренду
    create: async (brand: Omit<BrandDto, 'brandId'>): Promise<BrandDto> => {
        const { data } = await apiClient.post<BrandDto>('/Brand', brand);
        return data;
    },

    // Редагування бренду
    update: async (id: number, brand: BrandDto): Promise<void> => {
        await apiClient.put(`/Brand/${id}`, brand);
    },

    // Видалення бренду
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/Brand/${id}`);
    },

    // Завантаження зображення бренду
uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('imageFile', file);

    const { data } = await apiClient.post<{ imageUrl: string }>(
        '/Brand/upload-image',
        formData,
        {
            headers: {
                'Content-Type': undefined,
            },
        }
    );

    return data.imageUrl;
},

// Завантаження відео бренду
uploadVideo: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('videoFile', file);

    const { data } = await apiClient.post<{ videoUrl: string }>(
        '/Brand/upload-video',
        formData,
        {
            headers: {
                'Content-Type': undefined,
            },
        }
    );

    return data.videoUrl;
},
};