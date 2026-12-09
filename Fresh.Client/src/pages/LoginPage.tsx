import { useState, type FormEvent } from 'react';
import { loginUser } from '../api/authApi';
import { saveAuthSession } from '../api/httpClient';
import './AuthPages.css';

interface LoginPageProps {
  // Вызывается после успешного входа и сохранения токена
  onSuccess?: () => void;
}

/**
 * Страница входа: проверяет заполнение логина/email и пароля,
 * отправляет POST /api/auth/login, выводит ошибки API (401) и сохраняет токен.
 */
export function LoginPage({ onSuccess }: LoginPageProps) {
  // Поля формы входа
  const [emailOrUserName, setEmailOrUserName] = useState('');
  const [password, setPassword] = useState('');

  // Ошибки клиентской валидации и ошибка от сервера
  const [fieldErrors, setFieldErrors] = useState<{ emailOrUserName?: string; password?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Валидирует поля перед отправкой запроса на вход
  const validate = (): boolean => {
    const errors: { emailOrUserName?: string; password?: string } = {};

    if (!emailOrUserName.trim()) {
      errors.emailOrUserName = 'Введите email или логин';
    }
    if (!password) {
      errors.password = 'Введите пароль';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Отправляет учётные данные на сервер, сохраняет токен и вызывает onSuccess
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await loginUser({ emailOrUserName, password });
      saveAuthSession(response);
      onSuccess?.();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Ошибка авторизации');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page" aria-label="Вход">
      <div className="auth-card">
        <h1 className="auth-card__title">Вход в аккаунт</h1>

        {apiError && (
          <div className="auth-card__alert" role="alert">
            {apiError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="auth-field">
            <span>Email или логин</span>
            <input
              value={emailOrUserName}
              onChange={(e) => {
                setEmailOrUserName(e.target.value);
                setFieldErrors((prev) => ({ ...prev, emailOrUserName: undefined }));
              }}
              autoComplete="username"
            />
            {fieldErrors.emailOrUserName && (
              <small className="auth-field__error">{fieldErrors.emailOrUserName}</small>
            )}
          </label>

          <label className="auth-field">
            <span>Пароль</span>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              autoComplete="current-password"
            />
            {fieldErrors.password && (
              <small className="auth-field__error">{fieldErrors.password}</small>
            )}
          </label>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </div>
    </section>
  );
}