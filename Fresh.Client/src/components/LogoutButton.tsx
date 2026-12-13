import { useNavigate } from 'react-router-dom';
import { clearAuthSession } from '../api/httpClient';
import { useLanguage } from '../i18n/LanguageContext';

interface LogoutButtonProps {
  // Дополнительный колбэк, если родительскому компоненту нужно обновить состояние
  onLogout?: () => void;
}

/**
 * Кнопка выхода из аккаунта: удаляет JWT-токен из localStorage
 * и перенаправляет пользователя на страницу входа (/login).
 */
export function LogoutButton({ onLogout }: LogoutButtonProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Очищает сессию и перенаправляет на страницу входа
  const handleLogout = () => {
    clearAuthSession();
    onLogout?.();
    navigate('/login', { replace: true });
  };

  return (
    <button type="button" onClick={handleLogout} className="logout-btn">
      {t('auth.logout')}
    </button>
  );
}