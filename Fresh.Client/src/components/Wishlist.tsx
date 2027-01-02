import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, getAuthToken, getAuthUser } from '../api/httpClient';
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

