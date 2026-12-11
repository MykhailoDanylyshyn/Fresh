import type { BrandDto } from '../../types/brands';
import { API_BASE_URL } from '../../api/axiosInstance';

interface BrandCardProps {
  brand: BrandDto;
  variant?: 'default' | 'circle' | 'large';
}

const API_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export default function BrandCard({
  brand,
  variant = 'default',
}: BrandCardProps) {
  // Формування повного шляху до зображення бренду
  const imageUrl = brand.imageUrl
    ? `${API_URL}${brand.imageUrl.startsWith('/') ? '' : '/'}${brand.imageUrl}`
    : null;

  return (
    <article className={`brand-card brand-card--${variant}`}>
      <div className={`brand-card-image brand-card-image--${variant}`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={brand.brandName}
            loading="lazy"
          />
        ) : variant !== 'large' ? (
          <span>{brand.brandName}</span>
        ) : null}
      </div>

      {/* Назва під фотографією лише для звичайних і круглих карток */}
      {variant !== 'large' && (
        <p className="brand-card-name">
          {brand.brandName}
        </p>
      )}
    </article>
  );
}