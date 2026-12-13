import { Navigate } from 'react-router-dom';
import { getAuthToken, getAuthUser } from '../api/httpClient';
import { LogoutButton } from '../components/LogoutButton';
import { useLanguage } from '../i18n/LanguageContext';
import './AuthPages.css';

/**
 * Страница личного кабинета (/account):
 * проверяет наличие JWT-токена в localStorage (если не авторизован — редирект на /login),
 * отображает данные профиля и кнопку выхода из аккаунта.
 */
export function AccountPage() {
  const { t } = useLanguage();
  const token = getAuthToken();
  const user = getAuthUser();

  // Если пользователь не авторизован — отправляем на страницу входа
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="auth-page" aria-label={t('account.label')}>
      <div className="auth-card">
        <h1 className="auth-card__title">{t('account.title')}</h1>

        {user ? (
          <div className="auth-form">
            <p>
              <strong>{t('account.login')}</strong> {user.login}
            </p>
            <p>
              <strong>{t('account.email')}</strong> {user.email}
            </p>
            <p>
              <strong>{t('account.role')}</strong> {user.role}
            </p>
          </div>
        ) : (
          <p>{t('account.authorized')}</p>
        )}

        {/* Кнопка выхода находится только в аккаунте, после выхода редиректит на /login */}
        <LogoutButton />
      </div>
    </section>
  );
}