import type { BrandCollectionDto } from '../../types/brands';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { getBrandCollectionTitle } from '../../i18n/brandCollectionTitle';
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
  const { t } = useLanguage();
  const title = getBrandCollectionTitle(collection.brandCollectionId, collection.collectionName, t);

  return (
    <section className="brand-circle-carousel">
      <h2 className="brand-circle-carousel__title">
        {title}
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
                alt={t('brands.all')}
                loading="lazy"
              />
            </div>

            <p className="brand-card-name">
              {t('brands.all')}
            </p>
          </Link>
        )}
      </div>
    </section>
  );
}