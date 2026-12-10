import type { ProductDetails } from '../types/product';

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

// Форматирует числовую цену в читаемый вид в гривне без копеек
const priceFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0,
});

/**
 * Отображает основные данные о товаре: метаинформацию (бренд, категория, артикул),
 * заголовок, цену, статус наличия и краткое описание.
 */
export function ProductInfo({ product }: ProductInfoProps) {
  return (
    <section className="product-info" aria-label="Информация о товаре">
      {/* Метаданные товара: бренд, категория и артикул */}
      <div className="product-info__meta">
        {product.brandName && (
          <span className="product-info__brand">{product.brandName}</span>
        )}
        {product.categoryName && (
          <span className="product-info__category">{product.categoryName}</span>
        )}
        {product.productCode && (
          <span className="product-info__code">Артикул: {product.productCode}</span>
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
          {product.isInStock ? 'В наличии' : 'Нет в наличии'}
        </span>
      </div>

      {/* Краткое описание товара */}
      {product.description && (
        <p className="product-info__description">{product.description}</p>
      )}
    </section>
  );
}