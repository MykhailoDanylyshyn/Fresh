import { Link } from 'react-router-dom';
import { useBrandCollections } from '../../hooks/useBrandCollections';
import { API_BASE_URL } from '../../api/axiosInstance';
import { useLanguage } from '../../i18n/LanguageContext';
import { getBrandCollectionTitle } from '../../i18n/brandCollectionTitle';

import './BrandsMegaMenu.css';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export default function BrandsMegaMenu() {
  const { t } = useLanguage();

  // Отримання всіх колекцій з Backend
  const {
    data: collections = [],
    isLoading,
    isError,
  } = useBrandCollections();

  // Відбір колекцій для меню навігації
  const menuCollections = collections
    .filter(collection => collection.showInNavigation)
    .sort(
      (a, b) => a.brandCollectionId - b.brandCollectionId
    );

  // Розподіл колекцій за колонками меню
  const usedCollectionIds = [1, 2, 3, 4];

  const menuColumns = [
    menuCollections.filter(
      collection => collection.brandCollectionId === 2
    ),

    menuCollections.filter(
      collection =>
        collection.brandCollectionId === 1 ||
        collection.brandCollectionId === 3
    ),

    menuCollections.filter(
      collection =>
        collection.brandCollectionId === 4 ||
        !usedCollectionIds.includes(collection.brandCollectionId)
    ),
  ];

  // Формування списку унікальних брендів для промоблоку
  const promoBrands = Array.from(
    new Map(
      collections
        .filter(collection => collection.showOnBrandsPage)
        .flatMap(collection => collection.brands)
        .filter(brand => brand.imageUrl)
        .map(brand => [brand.brandId, brand])
    ).values()
  ).slice(0, 6);

  // Формування повного шляху до зображення
  const getImageUrl = (imageUrl: string | null) => {
    if (!imageUrl) return null;

    return `${API_ORIGIN}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  };

  // Перевірка завантаження даних
  if (isLoading) {
    return (
      <div className="mega-menu-grid mega-menu-grid--message">
        {t('brands.collectionsLoading')}
      </div>
    );
  }

  // Обробка помилки завантаження
  if (isError) {
    return (
      <div className="mega-menu-grid mega-menu-grid--message">
        {t('brands.collectionsError')}
      </div>
    );
  }

  return (
    <div className="mega-menu-grid">

      {/* Ліва частина меню: три колонки колекцій */}
      <div className="mega-menu-categories">
        {menuColumns.map((column, index) => (
          <div
            key={index}
            className="mega-menu-column"
          >
            {column.map(collection => (
              <section
                key={collection.brandCollectionId}
                className="mega-menu-category"
              >
                <h3 className="mega-menu-column-title">
                  {getBrandCollectionTitle(collection.brandCollectionId, collection.collectionName, t)}
                </h3>

                <ul className="mega-menu-brand-list">
                  {collection.brands.map(brand => (
                    <li key={brand.brandId}>
                      <Link
                        to={`/brands/${brand.brandId}`}
                        className="mega-menu-brand-link"
                      >
                        {brand.brandName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ))}
      </div>

      {/* Права частина меню: фотографії брендів */}
      <aside className="mega-menu-promotions">

        <div className="mega-menu-promo-grid">
          {promoBrands.map(brand => {
            const imageUrl = getImageUrl(brand.imageUrl);

            if (!imageUrl) return null;

            return (
              <Link
                key={brand.brandId}
                to={`/brands/${brand.brandId}`}
                className="mega-menu-promo-card"
              >
                <img
                  src={imageUrl}
                  alt={brand.brandName}
                  className="mega-menu-promo-image"
                  loading="lazy"
                />

                <span className="mega-menu-promo-name">
                  {brand.brandName}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Перехід до магазину брендів */}
        <Link
          to="/brands"
          className="mega-menu-shop-link"
        >
          {t('brands.shop')}
        </Link>

      </aside>

    </div>
  );
}