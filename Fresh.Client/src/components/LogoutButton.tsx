import { clearAuthSession } from '../api/httpClient';

interface LogoutButtonProps {
  // Вызывается после очистки токена из хранилища
  onLogout?: () => void;
}

/**
 * Кнопка выхода из аккаунта: удаляет JWT-токен из localStorage
 * и уведомляет родительский компонент о выходе.
 */
export function LogoutButton({ onLogout }: LogoutButtonProps) {
  // Очищает сессию и вызывает колбэк выхода
  const handleLogout = () => {
    clearAuthSession();
    onLogout?.();
  };

  return (
    <button type="button" onClick={handleLogout} className="logout-btn">
      Выйти
    </button>
  );
}