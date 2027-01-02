
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/authApi';
import { saveAuthSession, apiRequest } from '../api/httpClient';
import { getGuestCart, clearGuestCart } from '../api/guestCart';
import { useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '../i18n/LanguageContext';
import './AuthPages.css';

export function LoginPage() {
    const navigate = useNavigate();
    const back = useLocation().state?.wishlistReturn;
    const cache = useQueryClient();
    const { t } = useLanguage();

    const [emailOrUserName, setEmailOrUserName] = useState('');
    const [password, setPassword] = useState('');

    const [fieldErrors, setFieldErrors] = useState<{
        emailOrUserName?: string;
        password?: string;
    }>({});

    const [apiError, setApiError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const validate = (): boolean => {
        const errors: {
            emailOrUserName?: string;
            password?: string;
        } = {};

        if (!emailOrUserName.trim()) {
            errors.emailOrUserName = t('auth.enterEmailOrLogin');
        }

        if (!password) {
            errors.password = t('auth.enterPassword');
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setApiError(null);

        if (!validate()) return;

        setSubmitting(true);

        try {
            const response = await loginUser({
                emailOrUserName,
                password,
            });

            saveAuthSession(response);

            // Об'єднуємо гостьовий кошик із кошиком клієнта
            const guestItems = getGuestCart();

            if (guestItems.length > 0) {
                await apiRequest('/api/cart/merge', {
                    method: 'POST',
                    body: JSON.stringify(
                        guestItems.map((item) => ({
                            productSizeId: item.productSizeId,
                            quantity: item.quantity,
                        }))
                    ),
                });

                clearGuestCart();
            }

            await cache.invalidateQueries({
                queryKey: ['cart'],
            });

            navigate(typeof back === 'string' && /^\/(wishlist|catalog|products\/\d+)?(\?|$)/.test(back) ? back : '/account', { replace: true });

        } catch (err: unknown) {
            setApiError(
                err instanceof Error ? err.message : t('common.error')
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-page" aria-label={t('auth.loginLabel')}>
            <div className="auth-card">
                <h1 className="auth-card__title">{t('auth.loginTitle')}</h1>

                {apiError && (
                    <div className="auth-card__alert" role="alert">
                        {apiError}
                    </div>
                )}

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <label className="auth-field">
                        <span>{t('auth.emailOrLogin')}</span>
                        <input
                            value={emailOrUserName}
                            onChange={(e) => {
                                setEmailOrUserName(e.target.value);
                                setFieldErrors((prev) => ({
                                    ...prev,
                                    emailOrUserName: undefined,
                                }));
                            }}
                            autoComplete="username"
                        />
                        {fieldErrors.emailOrUserName && (
                            <small className="auth-field__error">
                                {fieldErrors.emailOrUserName}
                            </small>
                        )}
                    </label>

                    <label className="auth-field">
                        <span>{t('auth.password')}</span>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setFieldErrors((prev) => ({
                                    ...prev,
                                    password: undefined,
                                }));
                            }}
                            autoComplete="current-password"
                        />
                        {fieldErrors.password && (
                            <small className="auth-field__error">
                                {fieldErrors.password}
                            </small>
                        )}
                    </label>

                    <button type="submit" className="auth-submit" disabled={submitting}>
                        {submitting ? t('auth.loginPending') : t('auth.login')}
                    </button>

                    <p className="auth-card__footer">
                        {t('auth.noAccount')}{' '}
                        <Link to="/register">{t('auth.register')}</Link>
                    </p>
                </form>
            </div>
        </section>
    );
}
