import type { BrandDto } from './brand';

export interface BrandCollectionDto {
    brandCollectionId: number;
    collectionName: string;
    showInNavigation: boolean;
    showOnBrandsPage: boolean;
    brands: BrandDto[];
}