import type { ProductDetails } from '../types/product';
import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

interface ProductInfoProps {
  product: Pick<
    ProductDetails,
    | 'productName'
    | 'productCode'
    | 'brandName'
    | 'categoryName'
    | 'price'
    | 'description'
    | 'isInStock'
  >;
}

const CATEGORY_TRANSLATION_KEYS: Record<string, TranslationKey> = {
  'Взуття': 'product.category.footwear',
  'Дитячий одяг': 'product.category.children',
  'Жіночий одяг': 'product.category.women',
  'Сумки та аксесуари': 'product.category.accessories',
  'Товари для дому': 'product.category.home',
  'Чоловічий одяг': 'product.category.men',
};

const LOCALES = { uk: 'uk-UA', en: 'en-GB', ru: 'ru-RU' } as const;

/**
 * Отображает основные данные о товаре: метаинформацию (бренд, категория, артикул),
 * заголовок, цену, статус наличия и краткое описание.
 */
export function ProductInfo({ product }: ProductInfoProps) {
  const { t, lang } = useLanguage();
  const priceFormatter = new Intl.NumberFormat(LOCALES[lang], {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
  });
  const categoryKey = product.categoryName ? CATEGORY_TRANSLATION_KEYS[product.categoryName] : undefined;

  return (
    <section className="product-info" aria-label={t('product.infoLabel')}>
      {/* Метаданные товара: бренд, категория и артикул */}
      <div className="product-info__meta">
        {product.brandName && (
          <span className="product-info__brand">{product.brandName}</span>
        )}
        {product.categoryName && (
          <span className="product-info__category">
            {categoryKey ? t(categoryKey) : product.categoryName}
          </span>
        )}
        {product.productCode && (
          <span className="product-info__code">{t('product.article')}: {product.productCode}</span>
        )}
      </div>

      {/* Название товара */}
      <h1 className="product-info__title">{product.productName}</h1>

      {/* Цена и бейдж наличия */}
      <div className="product-info__price-row">
        <strong className="product-info__price">
          {priceFormatter.format(product.price)}
        </strong>

        <span
          className={`product-info__stock ${
            product.isInStock ? 'product-info__stock--in' : 'product-info__stock--out'
          }`}
        >
          {product.isInStock ? t('product.inStock') : t('product.outOfStock')}
        </span>
      </div>

      {/* Краткое описание товара */}
      {product.description && (
        <p className="product-info__description">{product.description}</p>
      )}
    </section>
  );
}