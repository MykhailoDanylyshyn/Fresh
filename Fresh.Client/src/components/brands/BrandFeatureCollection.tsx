import type { BrandCollectionDto } from '../../types/brands';
import { getBrandCollectionTitle } from '../../i18n/brandCollectionTitle';
import { useLanguage } from '../../i18n/LanguageContext';
import BrandCard from './BrandCard';

import './BrandFeatureCollection.css';

interface BrandFeatureCollectionProps {
  collection: BrandCollectionDto;
}

export default function BrandFeatureCollection({
  collection,
}: BrandFeatureCollectionProps) {
  const { t } = useLanguage();
  const title = getBrandCollectionTitle(collection.brandCollectionId, collection.collectionName, t);

  return (
    <section className="brand-feature-collection">

      <h2 className="brand-feature-collection__title">
        {title}
      </h2>

      <div className="brand-feature-collection__grid">
        {collection.brands.map(brand => (
          <BrandCard
            key={brand.brandId}
            brand={brand}
            variant="large"
          />
        ))}
      </div>

    </section>
  );
}