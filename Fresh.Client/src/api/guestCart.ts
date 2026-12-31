export interface GuestCartItem {
    productSizeId: number;
    productName: string;
    sizeName: string;
    unitPrice: number;
    quantity: number;
    stockQuantity: number;
    productImageURL?: string | null;
}

const GUEST_CART_KEY = 'fresh_guest_cart';

// Отримання гостьового кошика
export function getGuestCart(): GuestCartItem[] {
    const raw = localStorage.getItem(GUEST_CART_KEY);

    if (!raw) return [];

    try {
        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) return [];

        return parsed.filter((item): item is GuestCartItem => {
            if (!item || typeof item !== 'object') return false;

            const value = item as Record<string, unknown>;

            return (
                Number.isInteger(value.productSizeId) &&
                typeof value.productName === 'string' &&
                typeof value.sizeName === 'string' &&
                typeof value.unitPrice === 'number' &&
                typeof value.quantity === 'number' &&
                typeof value.stockQuantity === 'number' &&
                value.quantity > 0
            );
        });
    } catch {
        return [];
    }
}

// Збереження гостьового кошика та повідомлення про його зміну
export function saveGuestCart(items: GuestCartItem[]): void {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));

    window.dispatchEvent(new Event('fresh-guest-cart-changed'));
}

// Додавання товару до гостьового кошика
export function addGuestCartItem(item: GuestCartItem): void {
    const items = getGuestCart();

    const existingItem = items.find(
        (i) => i.productSizeId === item.productSizeId
    );

    const newQuantity = (existingItem?.quantity ?? 0) + item.quantity;

    if (newQuantity > item.stockQuantity) {
        throw new Error('Недостатня кількість товару на складі.');
    }

    if (existingItem) {
        existingItem.quantity = newQuantity;
        existingItem.stockQuantity = item.stockQuantity;
        existingItem.unitPrice = item.unitPrice;
    } else {
        items.push(item);
    }

    saveGuestCart(items);
}

// Зміна кількості товару
export function updateGuestCartItem(
    productSizeId: number,
    quantity: number
): void {
    const items = getGuestCart();
    const item = items.find((i) => i.productSizeId === productSizeId);

    if (!item) return;

    if (quantity <= 0) {
        removeGuestCartItem(productSizeId);
        return;
    }

    if (quantity > item.stockQuantity) {
        throw new Error('Недостатня кількість товару на складі.');
    }

    item.quantity = quantity;
    saveGuestCart(items);
}

// Видалення товару
export function removeGuestCartItem(productSizeId: number): void {
    const items = getGuestCart().filter(
        (i) => i.productSizeId !== productSizeId
    );

    saveGuestCart(items);
}

// Очищення гостьового кошика
export function clearGuestCart(): void {
    localStorage.removeItem(GUEST_CART_KEY);

    window.dispatchEvent(new Event('fresh-guest-cart-changed'));
}