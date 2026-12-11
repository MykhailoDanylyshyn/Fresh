import { useBrands } from '../hooks/useBrands';
import { useBrandCollections } from '../hooks/useBrandCollections';

import FeaturedBrandVideo from '../components/brands/FeaturedBrandVideo';
import BrandCollections from '../components/brands/BrandCollections';
import BrandTextList from '../components/brands/BrandTextList';
import './BrandsPage.css';

export default function BrandsPage() {
  // Отримання брендів
  const {
    data: brands = [],
    isLoading: brandsLoading,
    isError: brandsError,
    error: brandsErrorMessage,
  } = useBrands();

  // Отримання колекцій брендів
  const {
    data: collections = [],
    isLoading: collectionsLoading,
    isError: collectionsError,
    error: collectionsErrorMessage,
  } = useBrandCollections();

  // Перевірка завантаження даних
  if (brandsLoading || collectionsLoading) {
    return <p>Завантаження брендів...</p>;
  }

  // Обробка помилок завантаження
  if (brandsError || collectionsError) {
    return (
      <p className="error-text">
        Помилка:{' '}
        {brandsErrorMessage?.message ||
          collectionsErrorMessage?.message ||
          'Не вдалося завантажити дані.'}
      </p>
    );
  }

  // Вибір бренду для головного відеобаннера
  const featuredBrand = brands.find(brand => brand.videoUrl) ?? null;

  // Відбір колекцій для сторінки брендів
  const pageCollections = collections
    .filter(collection => collection.showOnBrandsPage)
    .sort((a, b) => {
      // Пріоритет відображення колекцій
      const priority = [7, 8, 6];

      const aIndex = priority.indexOf(a.brandCollectionId);
      const bIndex = priority.indexOf(b.brandCollectionId);

      const aPriority = aIndex === -1 ? 3 : aIndex;
      const bPriority = bIndex === -1 ? 3 : bIndex;

      return (
        aPriority - bPriority ||
        a.brandCollectionId - b.brandCollectionId
      );
    });

  return (
    <>
      {/* Відеобанер на всю ширину сторінки */}
      <FeaturedBrandVideo brand={featuredBrand} />

      {/* Основні колекції брендів */}
      <main className="brands-page">
        <BrandCollections collections={pageCollections} />
      </main>
      <main className="brands-page">
  <BrandCollections collections={pageCollections} />

  {/* Текстовий список брендів із меню навігації */}
  <BrandTextList collections={collections} />
</main>
    </>
  );
}