import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../api/cart';
import { apiRequest, getAuthToken } from '../api/httpClient';
import { API_ORIGIN } from '../api/axiosInstance';
import {
    getGuestCart,
    updateGuestCartItem,
    removeGuestCartItem,
    clearGuestCart,
} from '../api/guestCart';
import { useLanguage } from '../i18n/LanguageContext';
import './CartPage.css';

// Значок видалення товару
function TrashIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m19 6-1 14H6L5 6" />
            <path d="M10 11v5" />
            <path d="M14 11v5" />
        </svg>
    );
}

// Формування повного посилання на зображення
function getProductImageUrl(url?: string | null): string | null {
    if (!url) return null;

    try {
        return new URL(url, API_ORIGIN).href;
    } catch {
        return null;
    }
}

// Форматування ціни
function formatPrice(price: number): string {
    return price.toFixed(2);
}

export default function CartPage() {
    const { t } = useLanguage();
    const cache = useQueryClient();
    const navigate = useNavigate();

    const cart = useCart();
    const isAuthenticated = Boolean(getAuthToken());

    // Стан гостьового кошика
    const [guestItems, setGuestItems] = useState(() => getGuestCart());
    const [guestError, setGuestError] = useState<string | null>(null);
    const [checkoutNotice, setCheckoutNotice] = useState(false);

    // Початкова логіка зміни кількості товару через backend
    const change = useMutation({
        mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
            apiRequest(
                '/api/cart/items/' + id,
                quantity
                    ? { method: 'PUT', body: JSON.stringify({ quantity }) }
                    : { method: 'DELETE' }
            ),
        onSuccess: () => cache.invalidateQueries({ queryKey: ['cart'] }),
    });

    // Очищення кошика авторизованого користувача
    const clearServerCart = useMutation({
        mutationFn: () =>
            apiRequest('/api/cart/items', { method: 'DELETE' }),
        onSuccess: () => cache.invalidateQueries({ queryKey: ['cart'] }),
    });

    // Кількість товарів у кошику
    const guestTotalItems = guestItems.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalItems = isAuthenticated
        ? cart.data?.totalItems ?? 0
        : guestTotalItems;

    // Загальна вартість
    const guestTotalAmount = guestItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
    );

    const totalAmount = isAuthenticated
        ? cart.data?.totalAmount ?? 0
        : guestTotalAmount;

    const hasItems = totalItems > 0;

    // Зміна кількості товару гостя
    const changeGuestQuantity = (
        productSizeId: number,
        quantity: number
    ) => {
        try {
            setGuestError(null);
            updateGuestCartItem(productSizeId, quantity);
            setGuestItems(getGuestCart());
        } catch (error) {
            setGuestError(
                error instanceof Error
                    ? error.message
                    : 'Не вдалося змінити кількість товару.'
            );
        }
    };

    // Видалення одного товару гостя
    const removeGuestItem = (productSizeId: number) => {
        removeGuestCartItem(productSizeId);
        setGuestItems(getGuestCart());
    };

    // Повне очищення гостьового кошика
    const handleClearGuestCart = () => {
        clearGuestCart();
        setGuestItems([]);
        setGuestError(null);
    };

    // Оформлення замовлення
    const handleCheckout = () => {
        if (!hasItems) return;

        if (!isAuthenticated) {
            setCheckoutNotice(true);
            return;
        }

        navigate('/checkout');
    };

    // Показуємо завантаження серверного кошика
    if (isAuthenticated && cart.isLoading) {
        return (
            <main className="cart-page">
                <p className="cart-page__loading">
                    {t('common.loading')}
                </p>
            </main>
        );
    }

    // Обробка помилки завантаження
    if (isAuthenticated && cart.error) {
        return (
            <main className="cart-page">
                <h1 className="cart-page__title">
                    {t('cart.title')}
                </h1>

                <p className="cart-page__error" role="alert">
                    {cart.error.message}
                </p>

                <Link to="/catalog" className="cart-page__continue">
                    {t('cart.goShopping')}
                </Link>
            </main>
        );
    }

    // Порожній кошик
    if (!hasItems) {
        return (
            <main className="cart-page">
                <div className="cart-page__header">
                    <h1 className="cart-page__title">
                        {t('cart.title')} <span className="cart-page__count">(0)</span>
                    </h1>
                </div>

                <div className="cart-page__empty">
                    <p>{t('cart.empty')}</p>

                    <Link
                        to="/catalog"
                        className="cart-page__checkout-button"
                    >
                        {t('cart.goShopping')}
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="cart-page">

            {/* Заголовок кошика */}
            <div className="cart-page__header">
                <h1 className="cart-page__title">
                    {t('cart.title')}{' '}
                    <span className="cart-page__count">
                        ({totalItems})
                    </span>
                </h1>

                <Link to="/catalog" className="cart-page__continue">
                    Повернутися до покупок
                </Link>
            </div>

            <div className="cart-page__layout">

                {/* Ліва частина: список товарів */}
                <section className="cart-page__items">

                    {/* Очищення всього кошика */}
                    <div className="cart-page__clear-row">
                        <button
                            type="button"
                            className="cart-page__clear-button"
                            disabled={clearServerCart.isPending}
                            onClick={
                                isAuthenticated
                                    ? () => clearServerCart.mutate()
                                    : handleClearGuestCart
                            }
                        >
                            Очистити кошик
                        </button>
                    </div>

                    {/* Гостьові товари */}
                    {!isAuthenticated &&
                        guestItems.map((item) => {
                            const imageUrl = getProductImageUrl(
                                item.productImageURL
                            );

                            return (
                                <article
                                    className="cart-page__item"
                                    key={item.productSizeId}
                                >
                                    {/* Фотографія товару */}
                                    <div className="cart-page__image-wrap">
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={item.productName}
                                                className="cart-page__image"
                                            />
                                        ) : (
                                            <div className="cart-page__image-placeholder">
                                                Фото відсутнє
                                            </div>
                                        )}
                                    </div>

                                    {/* Інформація про товар */}
                                    <div className="cart-page__details">
                                        <h2 className="cart-page__product-title">
                                            {item.productName}
                                        </h2>

                                        <p className="cart-page__stock">
                                            В наявності
                                        </p>

                                        <p className="cart-page__meta-label">
                                            Розмір: {item.sizeName}
                                        </p>

                                        <div className="cart-page__meta">

                                            <span className="cart-page__meta-label">
                                                Кількість:
                                            </span>

                                            <div className="cart-page__quantity">
                                                <button
                                                    type="button"
                                                    className="cart-page__quantity-button"
                                                    disabled={item.quantity <= 1}
                                                    onClick={() =>
                                                        changeGuestQuantity(
                                                            item.productSizeId,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span className="cart-page__quantity-value">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    className="cart-page__quantity-button"
                                                    disabled={item.quantity >= item.stockQuantity}
                                                    onClick={() =>
                                                        changeGuestQuantity(
                                                            item.productSizeId,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <p className="cart-page__price">
                                                {formatPrice(item.unitPrice * item.quantity)}
                                            </p>

                                            <button
                                                type="button"
                                                className="cart-page__remove-button"
                                                title="Видалити товар"
                                                aria-label="Видалити товар"
                                                onClick={() =>
                                                    removeGuestItem(item.productSizeId)
                                                }
                                            >
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}

                    {/* Товари авторизованого користувача */}
                    {isAuthenticated &&
                        cart.data?.items.map((item) => {
                            const imageUrl = getProductImageUrl(
                                item.productImageURL
                            );

                            return (
                                <article
                                    className="cart-page__item"
                                    key={item.cartItemId}
                                >
                                    {/* Фотографія товару */}
                                    <div className="cart-page__image-wrap">
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={item.productName}
                                                className="cart-page__image"
                                            />
                                        ) : (
                                            <div className="cart-page__image-placeholder">
                                                Фото відсутнє
                                            </div>
                                        )}
                                    </div>

                                    {/* Інформація про товар */}
                                    <div className="cart-page__details">
                                        <h2 className="cart-page__product-title">
                                            {item.productName}
                                        </h2>

                                        <p className="cart-page__stock">
                                            В наявності
                                        </p>

                                        <p className="cart-page__meta-label">
                                            Розмір: {item.sizeName}
                                        </p>

                                        <div className="cart-page__meta">

                                            <span className="cart-page__meta-label">
                                                Кількість:
                                            </span>

                                            <div className="cart-page__quantity">
                                                <button
                                                    type="button"
                                                    className="cart-page__quantity-button"
                                                    disabled={item.quantity <= 1 || change.isPending}
                                                    onClick={() =>
                                                        change.mutate({
                                                            id: item.cartItemId,
                                                            quantity: item.quantity - 1,
                                                        })
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span className="cart-page__quantity-value">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    className="cart-page__quantity-button"
                                                    disabled={change.isPending}
                                                    onClick={() =>
                                                        change.mutate({
                                                            id: item.cartItemId,
                                                            quantity: item.quantity + 1,
                                                        })
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <p className="cart-page__price">
                                                {formatPrice(item.unitPrice * item.quantity)}
                                            </p>

                                            <button
                                                type="button"
                                                className="cart-page__remove-button"
                                                title="Видалити товар"
                                                aria-label="Видалити товар"
                                                disabled={change.isPending}
                                                onClick={() =>
                                                    change.mutate({
                                                        id: item.cartItemId,
                                                        quantity: 0,
                                                    })
                                                }
                                            >
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}

                    {/* Повідомлення про помилки */}
                    {guestError && (
                        <p className="cart-page__error" role="alert">
                            {guestError}
                        </p>
                    )}

                    {change.error && (
                        <p className="cart-page__error" role="alert">
                            {change.error.message}
                        </p>
                    )}

                    {clearServerCart.error && (
                        <p className="cart-page__error" role="alert">
                            {clearServerCart.error.message}
                        </p>
                    )}

                    <div className="cart-page__summary-row cart-page__summary-total">
                        <span>Разом:</span>
                        <strong>{formatPrice(totalAmount)}</strong>
                    </div>

                </section>

                {/* Права частина: підсумок замовлення */}
                <aside className="cart-page__summary">

                    <h2 className="cart-page__summary-title">
                        Разом:
                    </h2>

                    <div className="cart-page__summary-row">
                        <span>Товари ({totalItems})</span>
                        <strong>{formatPrice(totalAmount)}</strong>
                    </div>

                    <div className="cart-page__summary-total">
                        <div className="cart-page__summary-row">
                            <span>До сплати:</span>
                            <strong>{formatPrice(totalAmount)}</strong>
                        </div>
                    </div>

                    <p className="cart-page__delivery-note">
                        Вартість доставки буде розрахована під час оформлення замовлення.
                    </p>

                    <button
                        type="button"
                        className="cart-page__checkout-button"
                        onClick={handleCheckout}
                    >
                        Оформити замовлення
                    </button>

                    {/* Повідомлення для гостя */}
                    {checkoutNotice && !isAuthenticated && (
                        <div className="cart-page__auth-notice" role="alert">
                            <p>
                                Щоб оформити замовлення, спочатку увійдіть
                                або зареєструйтеся.
                            </p>

                            <div className="cart-page__auth-links">
                                <Link to="/login">
                                    Увійти
                                </Link>

                                <Link to="/register">
                                    Зареєструватися
                                </Link>
                            </div>
                        </div>
                    )}

                </aside>
            </div>

            <p>
                <Link to="/catalog" className="cart-page__continue">
                    {t('cart.goShopping')}
                </Link>
            </p>

        </main>
    );
}