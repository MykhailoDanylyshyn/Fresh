import type { BrandCollectionDto } from '../types/brandCollection';

export type BrandCollectionAction =
    | { type: 'ADD'; payload: BrandCollectionDto }
    | { type: 'UPDATE'; payload: BrandCollectionDto }
    | { type: 'DELETE'; payload: number }
    | { type: 'LOAD'; payload: BrandCollectionDto[] };

// Reducer — визначає, як змінюється стан колекцій
export function brandCollectionsReducer(
    state: BrandCollectionDto[],
    action: BrandCollectionAction
): BrandCollectionDto[] {
    switch (action.type) {
        case 'ADD':
            return [...state, action.payload];

        case 'UPDATE':
            return state.map(collection =>
                collection.brandCollectionId === action.payload.brandCollectionId
                    ? action.payload
                    : collection
            );

        case 'DELETE':
            return state.filter(
                collection =>
                    collection.brandCollectionId !== action.payload
            );

        case 'LOAD':
            return action.payload;

        default:
            return state;
    }
}