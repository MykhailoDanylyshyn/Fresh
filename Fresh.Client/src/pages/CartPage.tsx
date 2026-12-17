import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useCart } from '../api/cart';
import { apiRequest, getAuthToken } from '../api/httpClient';
import { useLanguage } from '../i18n/LanguageContext';

export default function CartPage() {
  const { t } = useLanguage();
  const cache = useQueryClient();
  const cart = useCart();
  const change = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      apiRequest('/api/cart/items/' + id, quantity
        ? { method: 'PUT', body: JSON.stringify({ quantity }) }
        : { method: 'DELETE' }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['cart'] }),
  });
  return <main className="shop">
    <h1>{t('cart.title')}</h1>
    {!getAuthToken() || cart.error ? <Link to="/login">{t('auth.login')}</Link>
      : !cart.data ? t('common.loading')
      : !cart.data.items.length ? <p>{t('cart.empty')}</p>
      : <>
        {cart.data.items.map(({ cartItemId: id, quantity, productName, sizeName, unitPrice }) =>
          <fieldset key={id} disabled={change.isPending}>
            <legend>{productName} · {sizeName}</legend>
            <button disabled={quantity === 1} onClick={() => change.mutate({ id, quantity: quantity - 1 })}>−</button>
            {' '}{quantity}{' '}
            <button onClick={() => change.mutate({ id, quantity: quantity + 1 })}>+</button>
            {' '}{(unitPrice * quantity).toFixed(2)}{' '}
            <button onClick={() => change.mutate({ id, quantity: 0 })}>{t('cart.remove')}</button>
          </fieldset>)}
        {change.error && <p role="alert">{change.error.message}</p>}
        <h2>{t('cart.total')} {cart.data.totalAmount.toFixed(2)}</h2>
      </>}
    <p><Link to="/catalog">{t('cart.goShopping')}</Link></p>
  </main>;
}
