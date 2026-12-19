import { useEffect, useState, type FormEvent } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { apiClient } from '../api/axiosInstance';
import { adminToken, errorText, productsApi, signOut } from '../api/productsApi';
import HomePage from '../pages/HomePage';
import BrandsPage from '../pages/BrandsPage';
import CategoriesPage from '../pages/CategoriesPage';
import ProductsPage from '../pages/ProductsPage';
import AdminHeader from '../components/layout/AdminHeader';

// Only for UI state. The API validates signatures and permissions.
function readSession() {
    const token = adminToken();
    if (!token) return null;
    try {
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const claims = JSON.parse(atob(payload));
        const role = claims.role ?? claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
        const expires = Number(claims.exp) * 1000;
        if (role === 'Admin' && Number.isFinite(expires) && expires > Date.now()) {
            return { token, expires };
        }
    } catch {
        return null;
    }
    return null;
}

export default function AppRoutes() {
    const [session, setSession] = useState(readSession);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    function logout(message = '') {
        signOut();
        setSession(null);
        setError(message);
    }

    useEffect(() => {
        if (!session) return;
        function expire() {
            if (adminToken() === session?.token) logout('Сеанс завершено. Увійдіть знову.');
        }
        const timer = window.setTimeout(expire, Math.max(0, session.expires - Date.now()));
        const id = apiClient.interceptors.response.use(undefined, err => {
            if (err.response?.status === 401 &&
                err.config?.headers?.Authorization === 'Bearer ' + session.token) expire();
            return Promise.reject(err);
        });
        return () => {
            window.clearTimeout(timer);
            apiClient.interceptors.response.eject(id);
        };
    }, [session]);

    async function login(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const data = new FormData(event.currentTarget);
        setBusy(true);
        setError('');
        try {
            await productsApi.login(String(data.get('login')).trim(), String(data.get('password')));
            const next = readSession();
            if (!next) logout('Не вдалося підтвердити сеанс адміністратора.');
            else setSession(next);
        } catch (err) {
            logout(errorText(err));
        } finally {
            setBusy(false);
        }
    }

    if (!session) return (
        <main className="brands-page product-admin">
            <form className="pa-card pa-login" style={{ margin: '10vh auto' }} onSubmit={login}>
                <p className="brands-page__eyebrow">Fresh / Адмінпанель</p>
                <h2>Вхід адміністратора</h2>
                {error && <p role="alert">{error}</p>}
                <label>Логін або email<input required name="login" autoComplete="username" /></label>
                <label>Пароль<input required name="password" type="password" autoComplete="current-password" /></label>
                <button disabled={busy} className="button button--primary">{busy ? 'Вхід…' : 'Увійти'}</button>
            </form>
        </main>
    );

    return (
        <BrowserRouter>
            <AdminHeader />
            <div className="brands-page" style={{ paddingBlock: 0, textAlign: 'right', marginBlock: 12 }}>
                <button className="button button--secondary" onClick={() => logout()}>Вийти</button>
            </div>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/brands" element={<BrandsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
