import { useState } from 'react';
import Header from './components/Header/Header';
import AppRoutes from './routes/AppRoutes';
import { getAuthToken } from './api/httpClient';
import { LogoutButton } from './components/LogoutButton';
import './App.css';

/**
 * Корневой компонент приложения: рендерит шапку и маршруты,
 * а также обновляет состояние сессии при выходе пользователя.
 */
export default function App() {
  // Триггер перерендера при изменении токена в localStorage
  const [, setAuthVersion] = useState(0);

  // Проверяет, авторизован ли пользователь по наличию токена в localStorage
  const isAuthenticated = Boolean(getAuthToken());

  // Сбрасывает состояние сессии после выхода из аккаунта
  const handleLogout = () => {
    setAuthVersion((v) => v + 1);
  };

  return (
    <>
      <Header cartCount={0} />
      {isAuthenticated && <LogoutButton onLogout={handleLogout} />}
      <AppRoutes />
    </>
  );
}