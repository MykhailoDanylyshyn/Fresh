import type { BrandCollectionDto } from '../../types/brands';
import { getBrandCollectionTitle } from '../../i18n/brandCollectionTitle';
import { useLanguage } from '../../i18n/LanguageContext';

import BrandCard from './BrandCard';
import BrandCircleCarousel from './BrandCircleCarousel';
import BrandFeatureCollection from './BrandFeatureCollection';

interface BrandCollectionSectionProps {
  collection: BrandCollectionDto;
}

export default function BrandCollectionSection({
  collection,
}: BrandCollectionSectionProps) {
  const { t } = useLanguage();
  const title = getBrandCollectionTitle(collection.brandCollectionId, collection.collectionName, t);

  // Колекція «У ТРЕНДІ» — круглі фотографії без картки всіх брендів
  if (collection.brandCollectionId === 5) {
    return (
      <BrandCircleCarousel
        collection={collection}
        showAllBrands={false}
      />
    );
  }

  // Колекція «ДИВИТИСЯ ЗА БРЕНДОМ» — з карткою всіх брендів
  if (collection.brandCollectionId === 7) {
    return (
      <BrandCircleCarousel
        collection={collection}
        showAllBrands={true}
      />
    );
  }

  // Колекції з великими фотографіями
  if (
    collection.brandCollectionId === 6 ||
    collection.brandCollectionId === 8
  ) {
    return <BrandFeatureCollection collection={collection} />;
  }

  // Стандартне відображення інших колекцій
  return (
    <section className="brand-collection-section brand-collection-section--default">
      <h2>{title}</h2>

      <div className="brands-grid brands-grid--default">
        {collection.brands.map(brand => (
          <BrandCard
            key={brand.brandId}
            brand={brand}
            variant="default"
          />
        ))}
      </div>
    </section>
  );
}