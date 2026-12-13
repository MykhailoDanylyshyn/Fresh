import {
    createContext,
    useReducer,
    useContext,
    useEffect,
    useCallback,
    type ReactNode,
    type Dispatch,
} from 'react';

import type { BrandDto } from '../types/brand';
import { brandsReducer, type Action } from './brandsReducer';
import { brandsApi } from '../api/brandsApi';

// Тип глобального контексту брендів
interface ContextType {
    brands: BrandDto[];
    dispatch: Dispatch<Action>;
    loadBrands: () => Promise<void>;
    addBrand: (brand: Omit<BrandDto, 'brandId'>) => Promise<void>;
    updateBrand: (brand: BrandDto) => Promise<void>;
    deleteBrand: (id: number) => Promise<void>;
}

// Створюємо глобальний контекст
export const BrandsContext = createContext<ContextType | undefined>(
    undefined
);

// Компонент-провайдер контексту брендів
export function BrandsProvider({ children }: { children: ReactNode }) {

    // useReducer керує станом брендів
    const [brands, dispatch] = useReducer(
        brandsReducer,
        []
    );

    // Завантажуємо бренди з Backend
    const loadBrands = useCallback(async () => {
        const data = await brandsApi.getAll();

        dispatch({
            type: 'LOAD',
            payload: data,
        });
    }, []);

    // Додаємо новий бренд
    const addBrand = async (brand: Omit<BrandDto, 'brandId'>) => {
        await brandsApi.create(brand);
        await loadBrands();
    };

    // Оновлюємо бренд
    const updateBrand = async (brand: BrandDto) => {
        await brandsApi.update(brand.brandId, brand);
        await loadBrands();
    };

    // Видаляємо бренд
    const deleteBrand = async (id: number) => {
        await brandsApi.delete(id);
        await loadBrands();
    };

    // Завантажуємо бренди під час запуску Provider
    useEffect(() => {
        loadBrands().catch(error => {
            console.error('Помилка завантаження брендів:', error);
        });
    }, [loadBrands]);

    // Передаємо дані та функції всім вкладеним компонентам
    return (
        <BrandsContext.Provider
            value={{
                brands,
                dispatch,
                loadBrands,
                addBrand,
                updateBrand,
                deleteBrand,
            }}
        >
            {children}
        </BrandsContext.Provider>
    );
}

// Hook для отримання контексту брендів
export function useBrands() {
    const context = useContext(BrandsContext);

    if (!context) {
        throw new Error(
            'useBrands повинен використовуватися всередині BrandsProvider'
        );
    }

    return context;
}