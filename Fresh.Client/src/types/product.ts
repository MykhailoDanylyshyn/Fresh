export interface ProductImage {
  productImageId: number;
  productImageURL: string;
}

export interface ProductSize {
  productSizeId: number;
  sizeId: number;
  sizeName: string;
  stockQuantity: number;
  isAvailable: boolean;
}

export interface ProductDetails {
  productId: number;
  productName: string;
  productCode: string;
  description: string | null;
  price: number;
  brandId: number;
  brandName: string;
  categoryId: number;
  categoryName: string | null;
  colorId: number;
  colorName: string;
  isInStock: boolean;
  images: ProductImage[];
  sizes: ProductSize[];
}