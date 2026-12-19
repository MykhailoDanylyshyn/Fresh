import {
    createContext,
    useReducer,
    useContext,
    useEffect,
    useCallback,
    type ReactNode,
    type Dispatch,
} from 'react';

import type { BrandCollectionDto } from '../types/brandCollection';

import {
    brandCollectionsReducer,
    type BrandCollectionAction,
} from './brandCollectionsReducer';

import { brandCollectionsApi } from '../api/brandCollectionsApi';

// Тип глобального контексту колекцій брендів
interface ContextType {
    collections: BrandCollectionDto[];
    dispatch: Dispatch<BrandCollectionAction>;

    loadCollections: () => Promise<void>;

    addCollection: (
        collection: Omit<BrandCollectionDto, 'brandCollectionId'>
    ) => Promise<BrandCollectionDto>;

    updateCollection: (
        collection: BrandCollectionDto
    ) => Promise<void>;

    deleteCollection: (id: number) => Promise<void>;

    addBrandToCollection: (
        collectionId: number,
        brandId: number
    ) => Promise<void>;

    removeBrandFromCollection: (
        collectionId: number,
        brandId: number
    ) => Promise<void>;
}

export const BrandCollectionsContext = createContext<
    ContextType | undefined
>(undefined);

export function BrandCollectionsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [collections, dispatch] = useReducer(
        brandCollectionsReducer,
        []
    );

    // Завантажити всі колекції
    const loadCollections = useCallback(async () => {
        const data = await brandCollectionsApi.getAll();

        dispatch({
            type: 'LOAD',
            payload: data,
        });
    }, []);

    // Додати колекцію
    const addCollection = async (
        collection: Omit<BrandCollectionDto, 'brandCollectionId'>
    ): Promise<BrandCollectionDto> => {
        const createdCollection = await brandCollectionsApi.create(collection);

        await loadCollections();

        return createdCollection;
    };

    // Оновити колекцію
    const updateCollection = async (
        collection: BrandCollectionDto
    ) => {
        await brandCollectionsApi.update(
            collection.brandCollectionId,
            collection
        );

        await loadCollections();
    };

    // Видалити колекцію
    const deleteCollection = async (id: number) => {
        await brandCollectionsApi.delete(id);

        await loadCollections();
    };

    // Додати бренд до колекції
    const addBrandToCollection = async (
        collectionId: number,
        brandId: number
    ) => {
        await brandCollectionsApi.addBrand(collectionId, brandId);

        await loadCollections();
    };

    // Видалити бренд із колекції
    const removeBrandFromCollection = async (
        collectionId: number,
        brandId: number
    ) => {
        await brandCollectionsApi.removeBrand(collectionId, brandId);

        await loadCollections();
    };

    // Завантаження колекцій під час відкриття застосунку
    useEffect(() => {
        loadCollections().catch(error => {
            console.error('Помилка завантаження колекцій:', error);
        });
    }, [loadCollections]);

    return (
        <BrandCollectionsContext.Provider
            value={{
                collections,
                dispatch,
                loadCollections,
                addCollection,
                updateCollection,
                deleteCollection,
                addBrandToCollection,
                removeBrandFromCollection,
            }}
        >
            {children}
        </BrandCollectionsContext.Provider>
    );
}

// Хук для використання контексту колекцій
export function useBrandCollections() {
    const context = useContext(BrandCollectionsContext);

    if (!context) {
        throw new Error(
            'useBrandCollections повинен використовуватися всередині BrandCollectionsProvider'
        );
    }

    return context;
}