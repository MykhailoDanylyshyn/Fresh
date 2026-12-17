import { useEffect, useState } from 'react';
import type { ProductSize } from '../types/product';
import { useLanguage } from '../i18n/LanguageContext';

interface AddToCartPayload {
  productId: number;
  productName: string;
  price: number;
  colorId: number;
  colorName: string;
  productSizeId: number;
  sizeId: number;
  sizeName: string;
  quantity: number;
}

interface AddToCartButtonProps {
  productId: number;
  productName: string;
  price: number;
  isInStock: boolean;
  colorId: number;
  colorName: string;
  selectedColorId: number | null;
  selectedSize: ProductSize | null;
  onAddToCart?: (payload: AddToCartPayload) => Promise<void> | void;
}

//Компонент для кнопки додаваня в кошик
export function AddToCartButton({
  productId,
  productName,
  price,
  isInStock,
  colorId,
  colorName,
  selectedColorId,
  selectedSize,
  onAddToCart,
}: AddToCartButtonProps) {
  const { t } = useLanguage();
  const [validationError, setValidationError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setValidationError(null);
  }, [selectedColorId, selectedSize]);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const isSizeAvailable =
    Boolean(selectedSize) &&
    Boolean(selectedSize?.isAvailable) &&
    (selectedSize?.stockQuantity ?? 0) > 0;

  const handleClick = async () => {
    setNotification(null);

    if (!isInStock) {
      setValidationError(t('product.itemUnavailable'));
      return;
    }

    if (selectedColorId === null) {
      setValidationError(t('product.chooseColor'));
      return;
    }

    if (!selectedSize || !isSizeAvailable) {
      setValidationError(t('product.chooseAvailableSize'));
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    try {
      await onAddToCart?.({
        productId,
        productName,
        price,
        colorId: selectedColorId ?? colorId,
        colorName,
        productSizeId: selectedSize.productSizeId,
        sizeId: selectedSize.sizeId,
        sizeName: selectedSize.sizeName,
        quantity: 1,
      });

      setNotification(
        t('product.addedNotification', {
          name: productName,
          color: colorName,
          size: selectedSize.sizeName,
        })
      );
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : t("error.network"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-to-cart">
      <button
        type="button"
        onClick={handleClick}
        disabled={!isInStock || isSubmitting}
        className="add-to-cart__btn"
      >
        {isSubmitting ? t('product.adding') : t('product.addToCart')}
      </button>

      {validationError && (
        <p role="alert" className="add-to-cart__error">
          {validationError}
        </p>
      )}

      {notification && (
        <div role="status" aria-live="polite" className="add-to-cart__toast">
          {notification}
        </div>
      )}
    </div>
  );
}