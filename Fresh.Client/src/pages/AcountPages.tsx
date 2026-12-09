import { Navigate } from 'react-router-dom';
import { getAuthToken, getAuthUser } from '../api/httpClient';
import { LogoutButton } from '../components/LogoutButton';
import './AuthPages.css';

/**
 * Страница личного кабинета (/account):
 * проверяет наличие JWT-токена в localStorage (если не авторизован — редирект на /login),
 * отображает данные профиля и кнопку выхода из аккаунта.
 */
export function AccountPage() {
  const token = getAuthToken();
  const user = getAuthUser();

  // Если пользователь не авторизован — отправляем на страницу входа
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="auth-page" aria-label="Личный кабинет">
      <div className="auth-card">
        <h1 className="auth-card__title">Личный кабинет</h1>

        {user ? (
          <div className="auth-form">
            <p>
              <strong>Логин:</strong> {user.login}
            </p>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p>
              <strong>Роль:</strong> {user.role}
            </p>
          </div>
        ) : (
          <p>Вы авторизованы.</p>
        )}

        {/* Кнопка выхода находится только в аккаунте, после выхода редиректит на /login */}
        <LogoutButton />
      </div>
    </section>
  );
}