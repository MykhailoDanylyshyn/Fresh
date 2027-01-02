import { useQuery } from '@tanstack/react-query';
import { apiRequest, getAuthToken, getAuthUser } from './httpClient';
type Cart = {
    cartId: number;
    totalItems: number;
    totalAmount: number;
    items: Array<{
        cartItemId: number;
        productSizeId: number;
        productName: string;
        sizeName: string;
        productImageURL?: string | null;
        quantity: number;
        unitPrice: number;
    }>;
};
export function useCart() {
  const user = getAuthUser();
  return useQuery({
    queryKey: ['cart', user?.userId],
    enabled: Boolean(user && getAuthToken()),
    queryFn: () => apiRequest<Cart>('/api/cart'),
    retry: false,
  });
}
