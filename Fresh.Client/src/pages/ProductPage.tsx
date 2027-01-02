import { WishlistButton } from '../components/Wishlist';
import { API_ORIGIN } from '../api/axiosInstance';
import { apiRequest, getAuthToken } from '../api/httpClient';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AddToCartButton } from '../components/AddToCartButton';
import { ProductGallery } from '../components/ProductGallery';
import { ProductInfo } from '../components/ProductInfo';
import { ProductVariantSelector } from '../components/ProductVariantSelector';
import type { ProductDetails } from '../types/product';
import { useLanguage } from '../i18n/LanguageContext';
import './ProductPage.css';
import { addGuestCartItem } from '../api/guestCart';

interface ProductPageProps {
  productId: number;
  apiBaseUrl?: string;
}

/**
 * Карточка товара в стиле Next: двухколоночная сетка без хедера и рекомендаций.
 * Загружает товар по ID, управляет выбором цвета/размера и выводит блоки информации.
 */
export function ProductPage({ productId, apiBaseUrl = API_ORIGIN }: ProductPageProps) {
  const { t, lang } = useLanguage();
  const cache = useQueryClient();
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

    // StrictMode може одразу скасувати перший запуск ефекту.
    queueMicrotask(async () => {
      if (controller.signal.aborted) return;
      try {
        const res = await fetch(`${apiBaseUrl}/api/products/${productId}`, {
          signal: controller.signal,
          headers: { 'Accept-Language': lang },
        });
        if (!res.ok) {
          throw new Error(res.status === 404 ? t('product.notFound') : t('product.loadError'));
        }
        const data = (await res.json()) as ProductDetails;
        if (controller.signal.aborted) return;
        setProduct({ ...data, images: data.images.map(image => ({
          ...image, productImageURL: new URL(image.productImageURL, apiBaseUrl || location.origin).href
        })) });
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof TypeError ? t('error.network') : err instanceof Error ? err.message : t('product.loadError'));
        setProduct(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    });

    // Прерывает активный fetch при обновлении эффекта или выходе со страницы
    return () => controller.abort();
  }, [productId, apiBaseUrl, lang, t]);

  // Показывает экран загрузки, пока ответ ещё не получен
  if (loading) {
    return (
      <section className="next-pdp next-pdp--loading" aria-busy="true">
        <div className="next-pdp__status">{t('product.loading')}</div>
      </section>
    );
  }

  return (
    <section className="next-pdp" aria-label={t('product.cardLabel')}>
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
            <WishlistButton id={productId} />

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

onAddToCart={async ({ productSizeId, quantity, sizeName }) => {
  // Отримуємо дані вибраного розміру
  const selectedSize = product.sizes.find(
    (s) => s.productSizeId === productSizeId
  );

  if (!selectedSize) {
    throw new Error('Вибраний розмір не знайдено.');
  }

  if (getAuthToken()) {
    // Додаємо товар до кошика авторизованого користувача
    await apiRequest('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productSizeId, quantity }),
    });

    await cache.invalidateQueries({ queryKey: ['cart'] });
  } else {
    // Додаємо товар до гостьового кошика
    addGuestCartItem({
      productSizeId,
      productName: product.productName,
      sizeName,
      unitPrice: product.price,
      quantity,
      stockQuantity: selectedSize.stockQuantity,
      productImageURL: product.images[0]?.productImageURL ?? null,
    });
  }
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
                  <span>{t('product.deliveryReturns')}</span>
                  <span>{isDeliveryOpen ? '−' : '+'}</span>
                </button>
                {isDeliveryOpen && (
                  <div className="next-pdp__accordion-body">
                    <p>{t('product.deliveryDetails')}</p>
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