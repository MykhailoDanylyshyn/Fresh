import { Link } from 'react-router-dom';
import type { BrandDto } from '../../types/brands';
import { API_BASE_URL } from '../../api/axiosInstance';
import './FeaturedBrandVideo.css';

interface FeaturedBrandVideoProps {
  brand: BrandDto | null;
}

const API_URL = API_BASE_URL.replace(/\/api\/?$/, '');

// Формування повного шляху до медіафайлу
const getMediaUrl = (url: string | null) => {
  if (!url) return undefined;
  if (url.startsWith('http')) return url;

  return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

export default function FeaturedBrandVideo({
  brand,
}: FeaturedBrandVideoProps) {
  if (!brand?.videoUrl) return null;

  return (
    <section className="featured-brand">

      <video
        className="featured-brand__video"
        autoPlay
        muted
        loop
        playsInline
        poster={getMediaUrl(brand.imageUrl)}
      >
        <source
          src={getMediaUrl(brand.videoUrl)}
          type="video/mp4"
        />
        Ваш браузер не підтримує відтворення відео.
      </video>

      <div className="featured-brand__overlay">
        <h1>{brand.brandName}</h1>

        <Link
          to={`/catalog?search=${encodeURIComponent(brand.brandName)}`}
          className="featured-brand__button"
        >
          ПОЧАТИ ШОПІНГ
        </Link>
      </div>

    </section>
  );
}