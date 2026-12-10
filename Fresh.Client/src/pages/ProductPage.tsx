import { useEffect, useState } from 'react';
import { AddToCartButton } from '../components/AddToCartButton';
import { ProductGallery } from '../components/ProductGallery';
import { ProductInfo } from '../components/ProductInfo';
import { ProductVariantSelector } from '../components/ProductVariantSelector';
import type { ProductDetails } from '../types/product';
import './ProductPage.css';

interface ProductPageProps {
  productId: number;
  apiBaseUrl?: string;
}

/**
 * Карточка товара в стиле Next: двухколоночная сетка без хедера и рекомендаций.
 * Загружает товар по ID, управляет выбором цвета/размера и выводит блоки информации.
 */
export function ProductPage({ productId, apiBaseUrl = '' }: ProductPageProps) {
  // Данные загруженного товара
  const [product, setProduct] = useState<ProductDetails | null>(null);
  // Флаг загрузки данных
  const [loading, setLoading] = useState(true);
  // Сообщение об ошибке при неудачном запросе
  const [error, setError] = useState<string | null>(null);

  // Выбранный цвет и размер
  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);
  const [selectedSizeId, setSelectedSizeId] = useState<number | null>(null);
  // Состояние раскрытия вкладки доставки и возврата (описание уже выведено в ProductInfo)
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);

  // Переключает раскрытие блока «Доставка и возврат»
  const toggleDelivery = () => {
    setIsDeliveryOpen((prev) => !prev);
  };

  // Загружает товар по productId и отменяет запрос при смене параметров или размонтировании
  useEffect(() => {
    setSelectedColorId(null);
    setSelectedSizeId(null);

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    // Запрашивает детали товара с бэкенда
    fetch(`${apiBaseUrl}/api/products/${productId}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404 ? 'Товар не найден (404)' : `Ошибка загрузки (${res.status})`
          );
        }
        return (await res.json()) as ProductDetails;
      })
      // Сохраняет полученный товар и завершает загрузку
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      // Обрабатывает ошибки сети и HTTP-статуса, игнорируя прерванные запросы
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Не удалось загрузить товар');
        setProduct(null);
        setLoading(false);
      });

    // Прерывает активный fetch при обновлении эффекта или выходе со страницы
    return () => controller.abort();
  }, [productId, apiBaseUrl]);

  // Показывает экран загрузки, пока ответ ещё не получен
  if (loading) {
    return (
      <section className="next-pdp next-pdp--loading" aria-busy="true">
        <div className="next-pdp__status">Загрузка товара...</div>
      </section>
    );
  }

  return (
    <section className="next-pdp" aria-label="Карточка товара">
      {error && !product ? (
        // Отображает ошибку загрузки товара
        <div className="next-pdp__error">
          <p>{error}</p>
        </div>
      ) : product ? (
        <div className="next-pdp__container">
          {/* Левая колонка: галерея товара */}
          <div className="next-pdp__media">
            <ProductGallery images={product.images} productName={product.productName} />
          </div>

          {/* Правая колонка: информация, варианты, покупка и условия доставки */}
          <div className="next-pdp__panel">
            <ProductInfo product={product} />

            <div className="next-pdp__variants">
              <ProductVariantSelector
                colorId={product.colorId}
                colorName={product.colorName}
                selectedColorId={selectedColorId}
                onSelectColor={setSelectedColorId}
                sizes={product.sizes}
                selectedSizeId={selectedSizeId}
                onSelectSize={setSelectedSizeId}
              />
            </div>

            <div className="next-pdp__actions">
              <AddToCartButton
                productId={product.productId}
                productName={product.productName}
                price={product.price}
                isInStock={product.isInStock}
                colorId={product.colorId}
                colorName={product.colorName}
                selectedColorId={selectedColorId}
                selectedSize={
                  // Находит выбранный размер по ID
                  product.sizes.find((s) => s.sizeId === selectedSizeId) ?? null
                }
                onAddToCart={() => {
                  // Подключи сюда логику добавления товара в корзину
                }}
              />
            </div>

            <div className="next-pdp__accordions">
              <div className="next-pdp__accordion-item">
                {/* Раскрывает или сворачивает информацию о доставке и возврате */}
                <button
                  type="button"
                  className="next-pdp__accordion-trigger"
                  aria-expanded={isDeliveryOpen}
                  onClick={toggleDelivery}
                >
                  <span>Доставка и возврат</span>
                  <span>{isDeliveryOpen ? '−' : '+'}</span>
                </button>
                {isDeliveryOpen && (
                  <div className="next-pdp__accordion-body">
                    <p>Стандартная доставка и возврат в соответствии с условиями магазина.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}