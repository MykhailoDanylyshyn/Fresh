import type { BrandCollectionDto } from '../../types/brands';
import { Link } from 'react-router-dom';
import BrandCard from './BrandCard';

import allBrandsImage from '../../assets/all-brands-image.jpg';
import './BrandCircleCarousel.css';

interface BrandCircleCarouselProps {
  collection: BrandCollectionDto;
  showAllBrands?: boolean;
}

export default function BrandCircleCarousel({
  collection,
  showAllBrands = true,
}: BrandCircleCarouselProps) {
  return (
    <section className="brand-circle-carousel">
      <h2 className="brand-circle-carousel__title">
        {collection.collectionName}
      </h2>

      <div className="brand-circle-carousel__track">
        {/* Бренди колекції */}
        {collection.brands.map(brand => (
          <BrandCard
            key={brand.brandId}
            brand={brand}
            variant="circle"
          />
        ))}

        {/* Картка переходу до всіх брендів */}
        {showAllBrands && (
          <Link
            to="/brands/all"
            className="brand-card brand-card--circle brand-circle-carousel__all-brands"
          >
            <div className="brand-card-image brand-card-image--circle">
              <img
                src={allBrandsImage}
                alt="Всі бренди"
                loading="lazy"
              />
            </div>

            <p className="brand-card-name">
              Всі бренди
            </p>
          </Link>
        )}
      </div>
    </section>
  );
}