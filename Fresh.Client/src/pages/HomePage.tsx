import { WishlistButton } from '../components/Wishlist';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../api/httpClient';
import { API_ORIGIN } from '../api/axiosInstance';
import { useLanguage } from '../i18n/LanguageContext';
import { translations, type TranslationKey } from '../i18n/translations';

type Product = { productId: number; productName: string; brandName: string; price: number; mainImageUrl?: string };
type Result = { products: Product[]; totalPages: number; page: number; totalCount: number };
type Category = { categoryId: number; categoryName: string };

export default function HomePage() {
  const { t } = useLanguage();
  const [params, set] = useSearchParams();
  const categories = useQuery({ queryKey: ['categories'], queryFn: () => apiRequest<Category[]>('/api/categories') });
  const slug = params.get('category');
  const key = ('nav.' + slug) as TranslationKey;
  const names = [slug, ...Object.values(translations).map(dict => dict[key])];
  const matched = categories.data?.find(c => names.some(n => n?.toLowerCase() === c.categoryName.toLowerCase()));
  const query = new URLSearchParams(params);
  query.delete('category');
  if (slug && matched) query.set('categoryId', String(matched.categoryId));
  const result = useQuery({
    queryKey: ['products', query.toString()],
    enabled: !slug || !!matched,
    queryFn: () => apiRequest<Result>('/api/products?' + query),
  });
  const data = result.data;
  function change(field: string, value: string) {
    const next = new URLSearchParams(query);
    next.delete('page');
    if (value) next.set(field, value);
    else next.delete(field);
    set(next);
  }
  return <main className="shop">
    <h1>{t('catalog.title')}</h1>
    <div className="filters">
      <select aria-label={t('catalog.category')} value={query.get('categoryId') ?? ''} onChange={e => change('categoryId', e.target.value)}>
        <option value="">{t('catalog.category')}</option>
        {categories.data?.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
      </select>
      <select aria-label={t('catalog.sort')} value={query.get('sortBy') ?? 'newest'} onChange={e => change('sortBy', e.target.value)}>
        <option value="newest">{t('catalog.sortNew')}</option>
        <option value="priceasc">{t('catalog.sortPriceAsc')}</option>
        <option value="pricedesc">{t('catalog.sortPriceDesc')}</option>
      </select>
      <Link to="/catalog">{t('catalog.reset')}</Link>
    </div>
    {result.error || categories.error ? <p role="alert">{t('common.error')}</p>
      : slug && categories.data && !matched ? <p>{t('catalog.noResults')}</p>
      : !data ? <p>{t('common.loading')}</p>
      : <>
        <p>{data.totalCount ? t('catalog.results', { count: data.totalCount }) : t('catalog.noResults')}</p>
        <section className="products">{data.products.map(p =>
          <article key={p.productId} className="wish-card"><Link to={'/products/' + p.productId}>
            {p.mainImageUrl && <img src={new URL(p.mainImageUrl, API_ORIGIN).href} alt="" />}
            <strong>{p.brandName}</strong><p>{p.productName}</p>{p.price.toFixed(2)}
          </Link><WishlistButton id={p.productId} /></article>)}</section>
        {data.page > 1 && <button onClick={() => change('page', String(data.page - 1))}>{t('common.back')}</button>}
        {data.page < data.totalPages && <button onClick={() => change('page', String(data.page + 1))}>{t('common.next')}</button>}
      </>}
  </main>;
}
