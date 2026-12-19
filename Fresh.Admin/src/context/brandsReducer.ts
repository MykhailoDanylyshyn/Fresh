import type { BrandDto } from '../types/brand';

export type Action =
    | { type: 'ADD'; payload: BrandDto }
    | { type: 'UPDATE'; payload: BrandDto }
    | { type: 'DELETE'; payload: number }
    | { type: 'LOAD'; payload: BrandDto[] };

// Reducer — це функція, яка визначає,
// як змінюється стан у відповідь на певну дію.
export function brandsReducer(
    state: BrandDto[],
    action: Action
): BrandDto[] {
    switch (action.type) {
        case 'ADD':
            return [...state, action.payload];

        case 'UPDATE':
            return state.map(brand =>
                brand.brandId === action.payload.brandId
                    ? action.payload
                    : brand
            );

        case 'DELETE':
            return state.filter(
                brand => brand.brandId !== action.payload
            );

        case 'LOAD':
            return action.payload;

        default:
            return state;
    }
}