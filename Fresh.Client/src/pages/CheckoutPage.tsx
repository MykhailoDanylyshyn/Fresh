import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCart } from '../api/cart';
import { apiRequest, getAuthToken } from '../api/httpClient';
import { API_ORIGIN } from '../api/axiosInstance';
import './CheckoutPage.css';

type PaymentMethod = 0 | 1 | 2;

interface UserProfile {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    country: string;
    city: string;
    street: string;
    building: string;
    apartment: string | null;
    postalCode: string;
}

interface OrderResponse {
    orderId: number;
    orderNumber: string;
    orderStatus: number;
    totalAmount: number;
    paymentMethod: number;
    paymentStatus: number;
    createdAt: string;
}

function getImageUrl(url?: string | null): string | null {
    if (!url) return null;

    try {
        return new URL(url, API_ORIGIN).href;
    } catch {
        return null;
    }
}

function formatPrice(price: number): string {
    return price.toFixed(2);
}

export default function CheckoutPage() {
    const cart = useCart();
    const queryClient = useQueryClient();

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>(0);

    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [createdOrder, setCreatedOrder] =
        useState<OrderResponse | null>(null);

    // Отримуємо профіль авторизованого користувача
    const profile = useQuery({
        queryKey: ['user-profile'],
        queryFn: () => apiRequest<UserProfile>('/api/auth/profile'),
        enabled: Boolean(getAuthToken()),
        retry: false,
    });

    // Створюємо замовлення
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage('');

        if (isSubmitting) return;

        try {
            setIsSubmitting(true);

            const order = await apiRequest<OrderResponse>(
                '/api/orders',
                {
                    method: 'POST',
                    body: JSON.stringify({
                        paymentMethod
                    })
                }
            );

            await queryClient.invalidateQueries({
                queryKey: ['cart']
            });

            setCreatedOrder(order);
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : 'Не вдалося оформити замовлення.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!getAuthToken()) {
        return (
            <main className="checkout-page">
                <h1 className="checkout-page__title">
                    Оформлення замовлення
                </h1>

                <p>
                    Щоб оформити замовлення, увійдіть у свій обліковий запис.
                </p>

                <Link to="/login">Увійти</Link>
                {' | '}
                <Link to="/register">Зареєструватися</Link>
            </main>
        );
    }

    // Відображаємо підтвердження після успішного оформлення
    if (createdOrder) {
        return (
            <main className="checkout-page">
                <div className="checkout-success">
                    <div className="checkout-success__icon">
                        ✓
                    </div>

                    <h1 className="checkout-page__title">
                        Дякуємо за замовлення!
                    </h1>

                    <p className="checkout-success__text">
                        Ваше замовлення успішно оформлено.
                    </p>

                    <div className="checkout-success__details">
                        <p>
                            <span>Номер замовлення:</span>
                            <strong>{createdOrder.orderNumber}</strong>
                        </p>

                        <p>
                            <span>Сума замовлення:</span>
                            <strong>
                                {formatPrice(createdOrder.totalAmount)}
                            </strong>
                        </p>

                        <p>
                            <span>Статус замовлення:</span>
                            <strong>Очікує обробки</strong>
                        </p>
                    </div>

                    <p className="checkout-success__message">
                        Ми отримали ваше замовлення та незабаром
                        почнемо його обробку.
                    </p>

                    <Link
                        to="/catalog"
                        className="checkout-page__button"
                    >
                        Продовжити покупки
                    </Link>
                </div>
            </main>
        );
    }

    if (profile.isPending || cart.isLoading) {
        return (
            <main className="checkout-page">
                Завантаження...
            </main>
        );
    }

    if (profile.error) {
        return (
            <main className="checkout-page">
                <p className="checkout-page__error">
                    Не вдалося завантажити профіль:
                    {' '}
                    {profile.error.message}
                </p>
            </main>
        );
    }

    if (cart.error) {
        return (
            <main className="checkout-page">
                <p className="checkout-page__error">
                    {cart.error.message}
                </p>

                <Link to="/cart">
                    Повернутися до кошика
                </Link>
            </main>
        );
    }

    if (!cart.data?.items.length) {
        return (
            <main className="checkout-page">
                <h1 className="checkout-page__title">
                    Оформлення замовлення
                </h1>

                <p>Ваш кошик порожній.</p>

                <Link to="/catalog">
                    Перейти до покупок
                </Link>
            </main>
        );
    }

    const user = profile.data;

    return (
        <main className="checkout-page">
            <h1 className="checkout-page__title">
                Оформлення замовлення
            </h1>

            <div className="checkout-page__delivery-total">
                <span>Разом</span>
                <strong>
                    {formatPrice(cart.data.totalAmount)}
                </strong>
            </div>

            <div className="checkout-page__layout">
                <section className="checkout-page__form-section">
                    <h2 className="checkout-page__section-title">
                        Дані отримувача
                    </h2>

                    <div className="checkout-page__delivery-info">
                        <strong>
                            {user.firstName} {user.lastName}
                        </strong>

                        <span>{user.phone}</span>
                        <span>{user.email}</span>
                    </div>

                    <h2 className="checkout-page__section-title">
                        Адреса доставки
                    </h2>

                    <div className="checkout-page__delivery-info">
                        <strong>
                            {user.country}, {user.city}
                        </strong>

                        <span>
                            вул. {user.street}, буд. {user.building}
                            {user.apartment
                                ? `, кв. ${user.apartment}`
                                : ''}
                        </span>

                        <span>
                            Поштовий індекс: {user.postalCode}
                        </span>

                        <span>Доставка безкоштовна</span>
                    </div>

                    <p className="checkout-page__legal">
                        Контактні дані та адреса доставки
                        використовуються з вашого профілю.
                        Змінити їх під час оформлення замовлення неможливо.
                    </p>

                    <form
                        className="checkout-page__form"
                        onSubmit={handleSubmit}
                    >
                        <h2 className="checkout-page__section-title">
                            Спосіб оплати
                        </h2>

                        <label className="checkout-page__field">
                            <span>Оберіть спосіб оплати *</span>

                            <select
                                value={paymentMethod}
                                onChange={(event) =>
                                    setPaymentMethod(
                                        Number(event.target.value) as PaymentMethod
                                    )
                                }
                            >
                                <option value={0}>
                                    Готівкою
                                </option>

                                <option value={1}>
                                    Карткою при отриманні
                                </option>

                                <option value={2}>
                                    Онлайн
                                </option>
                            </select>
                        </label>

                        {message && (
                            <p
                                className="checkout-page__message"
                                role="alert"
                            >
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="checkout-page__button checkout-page__submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? 'Оформлення...'
                                : 'Оформити замовлення'}
                        </button>
                    </form>
                </section>

                <aside className="checkout-page__summary">
                    <h2 className="checkout-page__section-title">
                        Ваше замовлення
                    </h2>

                    <div className="checkout-page__products">
                        {cart.data.items.map((item) => {
                            const imageUrl = getImageUrl(
                                item.productImageURL
                            );

                            return (
                                <div
                                    className="checkout-page__product"
                                    key={item.cartItemId}
                                >
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={item.productName ?? 'Товар'}
                                            className="checkout-page__product-image"
                                        />
                                    ) : (
                                        <div className="checkout-page__product-placeholder">
                                            Фото відсутнє
                                        </div>
                                    )}

                                    <div className="checkout-page__product-info">
                                        <strong>{item.productName}</strong>

                                        <span>
                                            Розмір: {item.sizeName}
                                        </span>

                                        <span>
                                            Кількість: {item.quantity}
                                        </span>

                                        <strong>
                                            {formatPrice(
                                                item.unitPrice * item.quantity
                                            )}
                                        </strong>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="checkout-page__summary-row">
                        <span>Товари</span>
                        <strong>
                            {formatPrice(cart.data.totalAmount)}
                        </strong>
                    </div>

                    <div className="checkout-page__summary-row">
                        <span>Доставка</span>
                        <strong>Безкоштовно</strong>
                    </div>

                    <div className="checkout-page__summary-total">
                        <span>До сплати</span>
                        <strong>
                            {formatPrice(cart.data.totalAmount)}
                        </strong>
                    </div>
                </aside>
            </div>

            <Link to="/cart" className="checkout-page__back">
                ← Повернутися до кошика
            </Link>
        </main>
    );
}
