import Header from "./components/Header/Header";
import AppRoutes from "./routes/AppRoutes";
import { useState } from 'react';
import { getAuthToken } from './api/httpClient';
import { LogoutButton } from './components/LogoutButton';
import { LoginPage } from './pages/LoginPage';
import { ProductPage } from './pages/ProductPage';
import { RegisterPage } from './pages/RegisterPage';
import './App.css';

function App() {
    return (
        <>
            <Header cartCount={0} />
            <AppRoutes />
        </>
    );
type Screen = 'product' | 'register' | 'login';

/**
 * Временная обёртка для проверки экрана товара, регистрации, входа и выхода
 * без роутера и хедера.
 */
export default function App() {
  // Текущий открытый экран
  const [screen, setScreen] = useState<Screen>('register');
  // Принудительный триггер перерендера после входа/регистрации/выхода
  const [, setAuthVersion] = useState(0);

  // Показывает кнопку выхода, если в localStorage сохранён токен
  const isAuthenticated = Boolean(getAuthToken());

  // Обновляет состояние авторизации и переключает на страницу товара
  const handleAuthSuccess = () => {
    setAuthVersion((v) => v + 1);
    setScreen('product');
  };

  // Обновляет состояние авторизации после выхода и открывает экран входа
  const handleLogout = () => {
    setAuthVersion((v) => v + 1);
    setScreen('login');
  };

  return (
    <div>
      {/* Панель переключения экранов для теста */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
        <button type="button" onClick={() => setScreen('product')}>
          Товар
        </button>
        <button type="button" onClick={() => setScreen('register')}>
          Регистрация
        </button>
        <button type="button" onClick={() => setScreen('login')}>
          Вход
        </button>
        {isAuthenticated && <LogoutButton onLogout={handleLogout} />}
      </div>

      {/* Рендерит активный экран */}
      {screen === 'product' && (
        <ProductPage productId={1} apiBaseUrl="http://localhost:5082" />
      )}
      {screen === 'register' && <RegisterPage onSuccess={handleAuthSuccess} />}
      {screen === 'login' && <LoginPage onSuccess={handleAuthSuccess} />}
    </div>
  );
}

export default App;