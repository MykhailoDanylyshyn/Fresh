// Типи даних брендів та колекцій
export interface BrandDto {
    brandId: number;
    brandName: string;
    imageUrl: string | null;
    videoUrl: string | null;
}

export interface BrandCollectionDto {
    brandCollectionId: number;
    collectionName: string;
    showInNavigation: boolean;
    showOnBrandsPage: boolean;
    brands: BrandDto[];
}

// Стани відображення розділу брендів
export type ViewState =
    | { name: 'brands' }
    | { name: 'brand-details'; id: number }
    | { name: 'brand-collections' };