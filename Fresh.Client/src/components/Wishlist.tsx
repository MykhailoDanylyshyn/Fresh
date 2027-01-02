import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, getAuthToken, getAuthUser } from '../api/httpClient';
import { API_ORIGIN } from '../api/axiosInstance';
import { useLanguage } from '../i18n/LanguageContext';
import './Wishlist.css';

type Item = {
  productId: number;
  productName: string;
  brandName: string;
  price: number;
  mainImageUrl: string | null;
  inStock: boolean;
};

function useWishlist() {
  const userId = getAuthToken() ? getAuthUser()?.userId : undefined;
  const queryKey = ['wishlist', userId];
  const query = useQuery({
    queryKey,
    enabled: !!userId,
    staleTime: 30000,
    queryFn: ({ signal }) => apiRequest<Item[]>('/api/wishlist', { signal }),
  });
  return { userId, queryKey, query };
}

function Heart({ active = false }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M12 21 3.8 13C-2 6.7 6.3-.1 12 6.1 17.7-.1 26 6.7 20.2 13Z" />
  </svg>;
}

export function WishlistLink() {
  const { t } = useLanguage();
  const { query } = useWishlist();
  const count = query.data?.length ?? 0;
  return <Link className="wish-link" to="/wishlist" title={t('wish.title')}
    aria-label={t('wish.title') + ' (' + count + ')'}>
    <Heart />{count > 0 && <span>{count}</span>}
  </Link>;
}

export function WishlistButton({ id }: { id: number }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const { userId, queryKey, query } = useWishlist();
  const saved = query.data?.some(item => item.productId === id) ?? false;
  const change = useMutation({
    mutationFn: () => apiRequest<void>('/api/wishlist/' + id, { method: saved ? 'DELETE' : 'POST' }),
    onSuccess: () => cache.invalidateQueries({ queryKey }),
  });
  const label = saved ? t('wish.remove') : t('wish.add');
  return <div className="wish-control">
    <button type="button" className="wish-button" aria-pressed={saved} aria-label={label} title={label}
      disabled={change.isPending || (!!userId && query.isPending)}
      onClick={() => {
        if (!userId) return navigate('/login', { state: { wishlistReturn: location.pathname + location.search } });
        if (query.isError) return void query.refetch();
        change.mutate();
      }}><Heart active={saved} /></button>
    {(change.isError || query.isError) && <small role="alert">{t('common.error')}</small>}
  </div>;
}

export function WishlistContent() {
  const { t, lang } = useLanguage();
  const { userId, query } = useWishlist();
  return <>
    {!userId ? <Link to="/login" state={{ wishlistReturn: '/wishlist' }}>{t('wish.login')}</Link>
      : query.isPending ? <p>{t('common.loading')}</p>
      : query.isError ? <p role="alert">{t('common.error')} <Link to="/login">{t('wish.login')}</Link></p>
      : !query.data.length ? <p>{t('wish.empty')}</p>
      : <section className="products">{query.data.map(p =>
          <article className="wish-card" key={p.productId}>
            <Link to={'/products/' + p.productId}>
              {p.mainImageUrl && <img src={new URL(p.mainImageUrl, API_ORIGIN).href} alt="" />}
              <strong>{p.brandName}</strong><p>{p.productName}</p>
              {p.price.toLocaleString(lang, { style: 'currency', currency: 'UAH' })}
              {!p.inStock && <p>{t('wish.out')}</p>}
            </Link>
            <WishlistButton id={p.productId} />
          </article>)}</section>}
    <p><Link to="/catalog">{t('catalog.title')}</Link></p>
  </>;
}

export function WishlistPage() {
  const { t } = useLanguage();
  return <main className="shop wishlist">
    <h1>{t('wish.title')}</h1>
    <WishlistContent />
  </main>;
}
