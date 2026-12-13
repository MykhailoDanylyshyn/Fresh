import type { CategoryDto } from '../types/category';

export type CategoryAction =
    | { type: 'ADD'; payload: CategoryDto }
    | { type: 'UPDATE'; payload: CategoryDto }
    | { type: 'DELETE'; payload: number }
    | { type: 'LOAD'; payload: CategoryDto[] };

// Reducer — визначає, як змінюється стан категорій
export function categoriesReducer(
    state: CategoryDto[],
    action: CategoryAction
): CategoryDto[] {
    switch (action.type) {
        case 'ADD':
            return [...state, action.payload];

        case 'UPDATE':
            return state.map(category =>
                category.categoryId === action.payload.categoryId
                    ? action.payload
                    : category
            );

        case 'DELETE':
            return state.filter(
                category => category.categoryId !== action.payload
            );

        case 'LOAD':
            return action.payload;

        default:
            return state;
    }
}