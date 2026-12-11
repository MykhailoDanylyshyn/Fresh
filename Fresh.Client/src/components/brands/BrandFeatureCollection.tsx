import type { BrandCollectionDto } from '../../types/brands';
import BrandCard from './BrandCard';

import './BrandFeatureCollection.css';

interface BrandFeatureCollectionProps {
  collection: BrandCollectionDto;
}

export default function BrandFeatureCollection({
  collection,
}: BrandFeatureCollectionProps) {
  return (
    <section className="brand-feature-collection">

      <h2 className="brand-feature-collection__title">
        {collection.collectionName}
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