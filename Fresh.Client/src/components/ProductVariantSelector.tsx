import { useEffect } from 'react';
import type { ProductSize } from '../types/product';
import { useLanguage } from '../i18n/LanguageContext';

interface ProductVariantSelectorProps {
  colorId: number;
  colorName: string;
  selectedColorId: number | null;
  onSelectColor: (colorId: number) => void;
  sizes: ProductSize[];
  selectedSizeId: number | null;
  onSelectSize: (sizeId: number | null) => void;
}

//Компонент для вибору товару

export function ProductVariantSelector({
  colorId,
  colorName,
  selectedColorId,
  onSelectColor,
  sizes,
  selectedSizeId,
  onSelectSize,
}: ProductVariantSelectorProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (selectedSizeId === null) return;
    const currentSize = sizes.find((s) => s.sizeId === selectedSizeId);
    if (!currentSize || !currentSize.isAvailable || currentSize.stockQuantity <= 0) {
      onSelectSize(null);
    }
  }, [sizes, selectedSizeId, onSelectSize]);

  const selectedSize = sizes.find((s) => s.sizeId === selectedSizeId) ?? null;

  return (
    <div className="variant-selector">
      <div className="variant-selector__group">
        <div className="variant-selector__label">
          <span>{t('product.color')}:</span>
          <strong>{colorName}</strong>
        </div>

        <div className="variant-selector__options" role="radiogroup" aria-label={t('product.colorChoice')}>
          <button
            type="button"
            role="radio"
            aria-checked={selectedColorId === colorId}
            onClick={() => onSelectColor(colorId)}
            className={`variant-selector__btn ${
              selectedColorId === colorId ? 'variant-selector__btn--active' : ''
            }`}
          >
            {colorName}
          </button>
        </div>
      </div>

      <div className="variant-selector__group">
        <div className="variant-selector__label">
          <span>{t('product.size')}:</span>
          <strong>{selectedSize ? selectedSize.sizeName : t('product.sizeNotSelected')}</strong>
        </div>

        <div className="variant-selector__options" role="radiogroup" aria-label={t('product.sizeChoice')}>
          {sizes.map((size) => {
            const available = size.isAvailable && size.stockQuantity > 0;
            const isSelected = size.sizeId === selectedSizeId;

            return (
              <button
                key={size.productSizeId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={!available}
                onClick={() => onSelectSize(isSelected ? null : size.sizeId)}
                className={`variant-selector__btn ${
                  isSelected ? 'variant-selector__btn--active' : ''
                } ${!available ? 'variant-selector__btn--disabled' : ''}`}
              >
                <span>{size.sizeName}</span>
                <small className="variant-selector__stock">
                  {available
                    ? ` ${t('product.stockCount', { count: size.stockQuantity })}`
                    : ` ${t('product.stockUnavailable')}`}
                </small>
              </button>
            );
          })}
        </div>
      </div>

      {selectedSize && (
        <p className="variant-selector__hint">
          {t('product.availableForSize')} <strong>{t('product.stockCount', { count: selectedSize.stockQuantity })}</strong>
        </p>
      )}
    </div>
  );
}