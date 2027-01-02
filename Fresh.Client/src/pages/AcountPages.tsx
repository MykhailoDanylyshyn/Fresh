import { WishlistContent } from '../components/Wishlist';

import { useState, useEffect, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { getAuthToken, getAuthUser, apiRequest } from '../api/httpClient';
import { LogoutButton } from '../components/LogoutButton';
import { useLanguage } from '../i18n/LanguageContext';
import './AccountPages.css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Order {
    orderId: number;
    orderNumber: string;
    orderStatus: number;
    totalAmount: number;
    paymentMethod: number;
    paymentStatus: number;
    createdAt: string;
}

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

type AccountSection = 'orders' | 'favorites' | 'profile' | 'address';

type OrderTab = 'pending' | 'delivered' | 'cancelled';

/**
 * Сторінка особистого кабінету:
 * відображає замовлення, дані профілю та адресу доставки.
 */
export function AccountPage() {
    const { t } = useLanguage();
    const token = getAuthToken();
    const user = getAuthUser();
    const queryClient = useQueryClient();

    const orders = useQuery({
        queryKey: ['orders'],
        queryFn: () => apiRequest<Order[]>('/api/orders'),
        enabled: Boolean(token),
        retry: false,
    });

    // Отримуємо дані профілю користувача
    const profile = useQuery({
        queryKey: ['user-profile'],
        queryFn: () => apiRequest<UserProfile>('/api/auth/profile'),
        enabled: Boolean(token),
        retry: false,
    });

    const [activeSection, setActiveSection] =
        useState<AccountSection>('orders');

    const [activeTab, setActiveTab] =
        useState<OrderTab>('pending');

    const [isEditingAddress, setIsEditingAddress] = useState(false);

    const [addressForm, setAddressForm] = useState<UserProfile>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        country: '',
        city: '',
        street: '',
        building: '',
        apartment: '',
        postalCode: '',
    });

    const [addressMessage, setAddressMessage] = useState('');

    // Заповнюємо форму отриманими даними профілю
    useEffect(() => {
        if (profile.data) {
            setAddressForm({
                ...profile.data,
                apartment: profile.data.apartment ?? '',
            });
        }
    }, [profile.data]);

    // Зберігаємо ім'я, прізвище, телефон та адресу без зміни Email
    const updateProfile = useMutation({
        mutationFn: (data: UserProfile) =>
            apiRequest<{ message: string }>('/api/auth/profile', {
                method: 'PUT',
                body: JSON.stringify({
                    firstName: data.firstName,
                    lastName: data.lastName,
                    phone: data.phone,
                    country: data.country,
                    city: data.city,
                    street: data.street,
                    building: data.building,
                    apartment: data.apartment,
                    postalCode: data.postalCode,
                }),
            }),

        onSuccess: async () => {
            setAddressMessage('Дані успішно збережено.');
            setIsEditingAddress(false);

            await queryClient.invalidateQueries({
                queryKey: ['user-profile'],
            });
        },

        onError: (error: Error) => {
            setAddressMessage(error.message);
        },
    });

    // Якщо користувач не авторизований — відправляємо на сторінку входу
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Обробка збереження адреси
    const handleAddressSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAddressMessage('');
        updateProfile.mutate(addressForm);
    };

    // Скасування редагування та відновлення початкових даних
    const handleAddressCancel = () => {
        if (profile.data) {
            setAddressForm({
                ...profile.data,
                apartment: profile.data.apartment ?? '',
            });
        }

        setIsEditingAddress(false);
        setAddressMessage('');
    };

    return (
        <main className="account-dashboard">
            <aside className="account-sidebar">
                <h2 className="account-sidebar__title">Мій кабінет</h2>

                <nav className="account-sidebar__menu">
                    <button
                        className={`account-sidebar__item ${activeSection === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveSection('orders')}
                    >
                        Мої замовлення
                    </button>

                    <button
                        className={`account-sidebar__item ${activeSection === 'favorites' ? 'active' : ''}`}
                        onClick={() => setActiveSection('favorites')}
                    >
                        Збережені товари
                    </button>

                    <button
                        className={`account-sidebar__item ${activeSection === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveSection('profile')}
                    >
                        Дані профілю
                    </button>

                    <button
                        className={`account-sidebar__item ${activeSection === 'address' ? 'active' : ''}`}
                        onClick={() => setActiveSection('address')}
                    >
                        Адреса доставки
                    </button>
                </nav>

                <div className="account-sidebar__continue">
                    <a href="/" className="account-sidebar__continue-link">
                        › Продовжити покупки
                    </a>
                </div>

                <div className="account-sidebar__logout">
                    <LogoutButton />
                </div>
            </aside>

            <section className="account-content">
                {activeSection === 'orders' && (
                    <>
                        <h1 className="account-content__title">Мої замовлення</h1>

                        <div className="account-tabs">
                            <button
                                className={`account-tabs__item ${activeTab === 'pending' ? 'active' : ''}`}
                                onClick={() => setActiveTab('pending')}
                            >
                                Очікують
                            </button>

                            <button
                                className={`account-tabs__item ${activeTab === 'delivered' ? 'active' : ''}`}
                                onClick={() => setActiveTab('delivered')}
                            >
                                Доставлені
                            </button>

                            <button
                                className={`account-tabs__item ${activeTab === 'cancelled' ? 'active' : ''}`}
                                onClick={() => setActiveTab('cancelled')}
                            >
                                Скасовані
                            </button>
                        </div>

                        {orders.isLoading && (
                            <div className="account-empty">
                                Завантаження замовлень...
                            </div>
                        )}

                        {orders.error && (
                            <div className="account-empty">
                                Помилка завантаження: {orders.error.message}
                            </div>
                        )}

                        {orders.data && (() => {
                            const filteredOrders = orders.data.filter((order) => {
                                if (activeTab === 'pending') {
                                    return order.orderStatus === 1 ||
                                        order.orderStatus === 2;
                                }

                                if (activeTab === 'delivered') {
                                    return order.orderStatus === 4;
                                }

                                return order.orderStatus === 5;
                            });

                            if (filteredOrders.length === 0) {
                                return (
                                    <div className="account-empty">
                                        Замовлень у цій категорії поки немає.
                                    </div>
                                );
                            }

                            return (
                                <div className="account-orders">
                                    {filteredOrders.map((order) => (
                                        <div
                                            className="account-order"
                                            key={order.orderId}
                                        >
                                            <h3>
                                                Замовлення № {order.orderNumber}
                                            </h3>

                                            <p>
                                                Дата: {' '}
                                                {new Date(order.createdAt)
                                                    .toLocaleDateString('uk-UA')}
                                            </p>

                                            <p>
                                                Сума: {' '}
                                                {order.totalAmount.toFixed(2)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            );
                        })()}
                    </>
                )}

                {activeSection === 'favorites' && (
                    <>
                        <h1 className="account-content__title">
                            Збережені товари
                        </h1>
                        <div className="shop wishlist">
                            <WishlistContent />
                        </div>
                    </>
                )}

                {activeSection === 'profile' && (
                    <section
                        className="auth-page"
                        aria-label={t('account.label')}
                    >
                        <div className="auth-card">
                            <h1 className="auth-card__title">
                                {t('account.title')}
                            </h1>

                            {user ? (
                                <div className="auth-form">
                                    <p>
                                        <strong>{t('account.login')}</strong>{' '}
                                        {user.login}
                                    </p>
                                    <p>
                                        <strong>{t('account.email')}</strong>{' '}
                                        {user.email}
                                    </p>
                                    <p>
                                        <strong>{t('account.role')}</strong>{' '}
                                        {user.role}
                                    </p>
                                </div>
                            ) : (
                                <p>{t('account.authorized')}</p>
                            )}
                        </div>
                    </section>
                )}

                {activeSection === 'address' && (
                    <>
                        <h1 className="account-content__title">
                            Адреса доставки
                        </h1>

                        {profile.isLoading && (
                            <div className="account-empty">
                                Завантаження адреси...
                            </div>
                        )}

                        {profile.error && (
                            <div className="account-empty">
                                Не вдалося завантажити адресу: {profile.error.message}
                            </div>
                        )}

                        {profile.data && !isEditingAddress && (
                            <div className="account-address-info">
                                <div className="account-address-details">
                                    <div>
                                        <span>Ім'я та прізвище</span>
                                        <strong>
                                            {profile.data.firstName} {profile.data.lastName}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Email</span>
                                        <strong>{profile.data.email}</strong>
                                    </div>

                                    <div>
                                        <span>Телефон</span>
                                        <strong>{profile.data.phone}</strong>
                                    </div>

                                    <div>
                                        <span>Країна</span>
                                        <strong>{profile.data.country}</strong>
                                    </div>

                                    <div>
                                        <span>Місто</span>
                                        <strong>{profile.data.city}</strong>
                                    </div>

                                    <div>
                                        <span>Вулиця</span>
                                        <strong>{profile.data.street}</strong>
                                    </div>

                                    <div>
                                        <span>Будинок</span>
                                        <strong>{profile.data.building}</strong>
                                    </div>

                                    <div>
                                        <span>Квартира</span>
                                        <strong>{profile.data.apartment || '—'}</strong>
                                    </div>

                                    <div>
                                        <span>Поштовий індекс</span>
                                        <strong>{profile.data.postalCode}</strong>
                                    </div>
                                </div>

                                {addressMessage && (
                                    <p className="account-address-message">
                                        {addressMessage}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    className="account-address-save"
                                    onClick={() => {
                                        setAddressMessage('');
                                        setIsEditingAddress(true);
                                    }}
                                >
                                    Редагувати адресу
                                </button>
                            </div>
                        )}

                        {profile.data && isEditingAddress && (
                            <form
                                className="account-address-form"
                                onSubmit={handleAddressSubmit}
                            >
                                <label>
                                    Ім'я
                                    <input
                                        type="text"
                                        value={addressForm.firstName}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                firstName: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Прізвище
                                    <input
                                        type="text"
                                        value={addressForm.lastName}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                lastName: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Телефон
                                    <input
                                        type="tel"
                                        value={addressForm.phone}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                phone: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Країна
                                    <input
                                        type="text"
                                        value={addressForm.country}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                country: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Місто
                                    <input
                                        type="text"
                                        value={addressForm.city}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                city: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Вулиця
                                    <input
                                        type="text"
                                        value={addressForm.street}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                street: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Будинок
                                    <input
                                        type="text"
                                        value={addressForm.building}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                building: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Квартира
                                    <input
                                        type="text"
                                        value={addressForm.apartment ?? ''}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                apartment: event.target.value,
                                            })
                                        }
                                    />
                                </label>

                                <label>
                                    Поштовий індекс
                                    <input
                                        type="text"
                                        value={addressForm.postalCode}
                                        onChange={(event) =>
                                            setAddressForm({
                                                ...addressForm,
                                                postalCode: event.target.value,
                                            })
                                        }
                                        required
                                    />
                                </label>

                                {addressMessage && (
                                    <p
                                        className="account-address-message"
                                        role="alert"
                                    >
                                        {addressMessage}
                                    </p>
                                )}

                                <div className="account-address-actions">
                                    <button
                                        type="submit"
                                        className="account-address-save"
                                        disabled={updateProfile.isPending}
                                    >
                                        {updateProfile.isPending
                                            ? 'Збереження...'
                                            : 'Зберегти зміни'}
                                    </button>

                                    <button
                                        type="button"
                                        className="account-address-cancel"
                                        onClick={handleAddressCancel}
                                        disabled={updateProfile.isPending}
                                    >
                                        Скасувати
                                    </button>
                                </div>
                            </form>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}
