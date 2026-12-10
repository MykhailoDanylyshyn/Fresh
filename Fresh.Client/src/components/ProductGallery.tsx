import { useEffect, useState } from 'react';
import type { ProductImage } from '../types/product';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

//Компонент галереї товару
export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  if (images.length === 0) {
    return (
      <div className="product-gallery product-gallery--empty">
        <span>Нет фото</span>
      </div>
    );
  }

  const currentImage = images[activeIndex] ?? images[0];

  return (
    <div className="product-gallery">
      <div className="product-gallery__main">
        <img
          src={currentImage.productImageURL}
          alt={productName}
          className="product-gallery__image"
        />
      </div>

      {images.length > 1 && (
        <div className="product-gallery__thumbs" role="tablist" aria-label="Галерея изображений">
          {images.map((image, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={image.productImageId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(index)}
                className={`product-gallery__thumb ${
                  isSelected ? 'product-gallery__thumb--active' : ''
                }`}
              >
                <img
                  src={image.productImageURL}
                  alt={`${productName} — фото ${index + 1}`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}