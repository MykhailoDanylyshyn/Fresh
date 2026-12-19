export interface Stock { sizeId: number; stockQuantity: number }
export interface Photo { productImageId: number; productImageURL: string }
export interface ProductInput {
    productName: string;
    productCode: string;
    description: string | null;
    price: number;
    categoryId: number;
    brandId: number;
    colorId: number;
    sizes: Stock[];
}
export interface ProductDetails extends ProductInput {
    productId: number;
    images: Photo[];
}
export interface ProductRow extends Omit<ProductInput, 'sizes'> {
    productId: number;
    brandName: string;
    categoryName: string;
    colorName: string;
    mainImageUrl: string | null;
}
export interface Catalog { products: ProductRow[]; totalCount: number; totalPages: number }
export interface Color { colorId: number; colorName: string }
export interface Size { sizeId: number; sizeName: string }
