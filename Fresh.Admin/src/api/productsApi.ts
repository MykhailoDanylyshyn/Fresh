import axios from 'axios';
import { API_ORIGIN, apiClient } from './axiosInstance';
import type { Catalog, Color, Photo, ProductDetails, ProductInput, Size } from '../types/product';

const key = 'fresh.admin.token';
export const adminToken = () => sessionStorage.getItem(key);
export const signOut = () => sessionStorage.removeItem(key);
export const imageUrl = (url: string) => new URL(url, API_ORIGIN || location.origin).href;
const auth = () => ({ headers: { Authorization: 'Bearer ' + adminToken() } });

export function errorText(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const response = error.response;
        if (response?.status === 401) return 'Перевірте дані для входу або увійдіть повторно.';
        if (response?.status === 403) return 'Потрібна роль Admin.';
        if (response?.status === 413) return 'Завеликий обсяг фото.';
        if (!response) return 'Немає зв’язку з API. Перевірте сервер та HTTPS.';
        return response.data?.message || response.data?.title || 'Не вдалося виконати запит.';
    }
    return error instanceof Error ? error.message : 'Помилка запиту.';
}

export const productsApi = {
    async login(emailOrUserName: string, password: string) {
        const { data } = await apiClient.post<{ role: string; token: string }>('/auth/login', { emailOrUserName, password });
        if (data.role !== 'Admin') throw new Error('Вхід доступний тільки адміністратору.');
        sessionStorage.setItem(key, data.token);
    },
    async list(page: number, search: string) {
        return (await apiClient.get<Catalog>('/products', { params: { page, pageSize: 12, search } })).data;
    },
    async get(id: number) {
        return (await apiClient.get<ProductDetails>('/products/' + id)).data;
    },
    async colors() { return (await apiClient.get<Color[]>('/colors')).data; },
    async sizes(categoryId: number) {
        return (await apiClient.get<Size[]>('/sizes', { params: { categoryId } })).data;
    },
    async save(id: number | undefined, product: ProductInput) {
        if (id) {
            await apiClient.put('/products/' + id, product, auth());
            return id;
        }
        return (await apiClient.post<{ productId: number }>('/products', product, auth())).data.productId;
    },
    async upload(id: number, files: File[]) {
        const body = new FormData();
        files.forEach(file => body.append('files', file));
        return (await apiClient.post<Photo[]>('/products/' + id + '/images', body,
            { headers: { ...auth().headers, 'Content-Type': 'multipart/form-data' } })).data;
    },
    removePhoto: (id: number, image: number) => apiClient.delete('/products/' + id + '/images/' + image, auth()),
    remove: (id: number) => apiClient.delete('/products/' + id, auth()),
};
