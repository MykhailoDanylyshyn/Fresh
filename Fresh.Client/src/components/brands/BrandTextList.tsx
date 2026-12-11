import type { BrandCollectionDto } from '../../types/brands';
import { Link } from 'react-router-dom';
import './BrandTextList.css';


interface BrandTextListProps {
  collections: BrandCollectionDto[];
}

export default function BrandTextList({
  collections,
}: BrandTextListProps) {
  // Отримання колекцій, які відображаються в меню навігації
  const navigationBrands = Array.from(
    new Map(
      collections
        .filter(collection => collection.showInNavigation)
        .flatMap(collection => collection.brands)
        .map(brand => [brand.brandId, brand])
    ).values()
  ).sort((a, b) =>
    a.brandName.localeCompare(b.brandName)
  );

  return (
    <section className="brand-text-list">
      <div className="brand-text-list__items">
        {navigationBrands.map(brand => (
          <Link
            key={brand.brandId}
            to={`/brands/${brand.brandId}`}
            className="brand-text-list__link"
          >
            {brand.brandName}
          </Link>
        ))}
      </div>
    </section>
  );
}