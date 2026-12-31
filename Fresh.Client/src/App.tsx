import { useLocation } from 'react-router-dom';
import { useCart } from './api/cart';
import { useEffect, useState } from 'react';
import Header from './components/Header/Header';
import AppRoutes from './routes/AppRoutes';
import { getAuthToken } from './api/httpClient';
import { getGuestCart } from './api/guestCart';
import { LogoutButton } from './components/LogoutButton';
import './App.css';

/**
 * Кореневий компонент застосунку.
 * Відображає кількість товарів у кошику гостя або авторизованого користувача.
 */
export default function App() {
    useLocation();

    const cart = useCart();

    // Тригер оновлення стану після входу або виходу
    const [, setAuthVersion] = useState(0);

    // Кількість товарів у гостьовому кошику
    const [guestCartCount, setGuestCartCount] = useState(() =>
        getGuestCart().reduce((sum, item) => sum + item.quantity, 0)
    );

    const isAuthenticated = Boolean(getAuthToken());

    // Слухаємо зміни гостьового кошика
    useEffect(() => {
        const updateGuestCartCount = () => {
            const items = getGuestCart();
            setGuestCartCount(
                items.reduce((sum, item) => sum + item.quantity, 0)
            );
        };

        window.addEventListener('fresh-guest-cart-changed', updateGuestCartCount);
        window.addEventListener('storage', updateGuestCartCount);

        updateGuestCartCount();

        return () => {
            window.removeEventListener('fresh-guest-cart-changed', updateGuestCartCount);
            window.removeEventListener('storage', updateGuestCartCount);
        };
    }, []);

    // Оновлюємо стан після виходу з акаунта
    const handleLogout = () => {
        setAuthVersion((version) => version + 1);
    };

    return (
        <>
            <Header
                cartCount={
                    isAuthenticated
                        ? cart.data?.totalItems ?? 0
                        : guestCartCount
                }
            />

            {isAuthenticated && <LogoutButton onLogout={handleLogout} />}

            <AppRoutes />
        </>
    );
}