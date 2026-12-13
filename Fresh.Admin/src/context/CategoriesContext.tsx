import {
    createContext,
    useReducer,
    useContext,
    useEffect,
    useCallback,
    type ReactNode,
    type Dispatch,
} from 'react';

import type { CategoryDto } from '../types/category';
import {
    categoriesReducer,
    type CategoryAction,
} from './categoriesReducer';

import { categoriesApi } from '../api/categoriesApi';

// Тип глобального контексту категорій
interface ContextType {
    categories: CategoryDto[];
    dispatch: Dispatch<CategoryAction>;
    loadCategories: () => Promise<void>;
    addCategory: (category: Omit<CategoryDto, 'categoryId'>) => Promise<void>;
    updateCategory: (category: CategoryDto) => Promise<void>;
    deleteCategory: (id: number) => Promise<void>;
}

export const CategoriesContext = createContext<ContextType | undefined>(
    undefined
);

export function CategoriesProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [categories, dispatch] = useReducer(categoriesReducer, []);

    // Завантажити всі категорії
    const loadCategories = useCallback(async () => {
        const data = await categoriesApi.getAll();

        dispatch({
            type: 'LOAD',
            payload: data,
        });
    }, []);

    // Додати категорію
    const addCategory = async (
        category: Omit<CategoryDto, 'categoryId'>
    ) => {
        await categoriesApi.create(category);
        await loadCategories();
    };

    // Оновити категорію
    const updateCategory = async (category: CategoryDto) => {
        await categoriesApi.update(category.categoryId, category);
        await loadCategories();
    };

    // Видалити категорію
    const deleteCategory = async (id: number) => {
        await categoriesApi.delete(id);
        await loadCategories();
    };

    // Завантаження категорій під час відкриття застосунку
    useEffect(() => {
        loadCategories().catch(error => {
            console.error('Помилка завантаження категорій:', error);
        });
    }, [loadCategories]);

    return (
        <CategoriesContext.Provider
            value={{
                categories,
                dispatch,
                loadCategories,
                addCategory,
                updateCategory,
                deleteCategory,
            }}
        >
            {children}
        </CategoriesContext.Provider>
    );
}

// Хук для використання контексту категорій
export function useCategories() {
    const context = useContext(CategoriesContext);

    if (!context) {
        throw new Error(
            'useCategories повинен використовуватися всередині CategoriesProvider'
        );
    }

    return context;
}