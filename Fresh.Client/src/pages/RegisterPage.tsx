import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/authApi';
import { saveAuthSession } from '../api/httpClient';
import { useLanguage } from '../i18n/LanguageContext';
import type { RegisterRequest } from '../types/auth';
import './AuthPages.css';

type FormErrors = Partial<Record<keyof RegisterRequest | 'confirmPassword', string>>;

/**
 * Страница регистрации: валидирует обязательные поля и опциональный адрес,
 * отправляет данные на POST /api/auth/register, сохраняет JWT-токен
 * и перенаправляет пользователя на главную страницу.
 */
export function RegisterPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Состояние всех полей формы регистрации
  const [form, setForm] = useState<RegisterRequest & { confirmPassword: string }>({
    firstName: '',
    lastName: '',
    login: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    country: '',
    city: '',
    street: '',
    building: '',
    apartment: '',
    postalCode: '',
  });

  // Ошибки валидации по отдельным полям
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  // Общая ошибка от API (например, 409 Conflict — email или логин уже заняты)
  const [apiError, setApiError] = useState<string | null>(null);
  // Флаг отправки формы
  const [submitting, setSubmitting] = useState(false);

  // Обновляет значение поля и очищает ошибку для этого поля при вводе
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof FormErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // Проверяет корректность заполнения полей перед отправкой на сервер
  const validate = (): boolean => {
    const errors: FormErrors = {};

    if (!form.firstName.trim()) errors.firstName = t('auth.enterFirstName');
    if (!form.lastName.trim()) errors.lastName = t('auth.enterLastName');

    if (!form.login.trim()) {
      errors.login = t('auth.enterLogin');
    } else if (form.login.trim().length < 3) {
      errors.login = t('auth.loginTooShort');
    }

    if (!form.email.trim()) {
      errors.email = t('auth.enterEmail');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = t('auth.invalidEmail');
    }

    if (!form.phone.trim()) {
      errors.phone = t('auth.enterPhone');
    } else if (!/^\+?[0-9\s\-()]{7,20}$/.test(form.phone.trim())) {
      errors.phone = t('auth.invalidPhone');
    }

    if (!form.password) {
      errors.password = t('auth.enterPasswordRegister');
    } else if (form.password.length < 6) {
      errors.password = t('auth.passwordTooShort');
    }

    if (form.password !== form.confirmPassword) {
      errors.confirmPassword = t('auth.passwordsMismatch');
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Обрабатывает отправку формы: валидирует, регистрирует пользователя, сохраняет токен и редиректит
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const { confirmPassword: _, ...payload } = form;
      const response = await registerUser({
        ...payload,
        apartment: payload.apartment?.trim() || null,
      });

      // Сохраняет полученный токен и переводит пользователя на главную страницу
      saveAuthSession(response);
        navigate('/account', { replace: true });
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : t('auth.registerError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page" aria-label={t('auth.registerLabel')}>
      <div className="auth-card">
        <h1 className="auth-card__title">{t('auth.registerTitle')}</h1>

        {apiError && (
          <div className="auth-card__alert" role="alert">
            {apiError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-form__row">
            <label className="auth-field">
              <span>{t('auth.firstName')} *</span>
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                autoComplete="given-name"
              />
              {fieldErrors.firstName && (
                <small className="auth-field__error">{fieldErrors.firstName}</small>
              )}
            </label>

            <label className="auth-field">
              <span>{t('auth.lastName')} *</span>
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                autoComplete="family-name"
              />
              {fieldErrors.lastName && (
                <small className="auth-field__error">{fieldErrors.lastName}</small>
              )}
            </label>
          </div>

          <div className="auth-form__row">
            <label className="auth-field">
              <span>{t('auth.loginField')} *</span>
              <input
                name="login"
                value={form.login}
                onChange={handleChange}
                autoComplete="username"
              />
              {fieldErrors.login && (
                <small className="auth-field__error">{fieldErrors.login}</small>
              )}
            </label>

            <label className="auth-field">
              <span>{t('auth.phone')} *</span>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
              {fieldErrors.phone && (
                <small className="auth-field__error">{fieldErrors.phone}</small>
              )}
            </label>
          </div>

          <label className="auth-field">
            <span>{t('auth.email')} *</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {fieldErrors.email && (
              <small className="auth-field__error">{fieldErrors.email}</small>
            )}
          </label>

          <div className="auth-form__row">
            <label className="auth-field">
              <span>{t('auth.password')} *</span>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              {fieldErrors.password && (
                <small className="auth-field__error">{fieldErrors.password}</small>
              )}
            </label>

            <label className="auth-field">
              <span>{t('auth.confirmPassword')} *</span>
              <input
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              {fieldErrors.confirmPassword && (
                <small className="auth-field__error">{fieldErrors.confirmPassword}</small>
              )}
            </label>
          </div>

          <fieldset className="auth-fieldset">
            <legend>{t('auth.deliveryAddressOptional')}</legend>

            <div className="auth-form__row">
              <label className="auth-field">
                <span>{t('auth.country')}</span>
                <input name="country" value={form.country} onChange={handleChange} />
              </label>

              <label className="auth-field">
                <span>{t('auth.city')}</span>
                <input name="city" value={form.city} onChange={handleChange} />
              </label>
            </div>

            <div className="auth-form__row">
              <label className="auth-field">
                <span>{t('auth.street')}</span>
                <input name="street" value={form.street} onChange={handleChange} />
              </label>

              <label className="auth-field">
                <span>{t('auth.building')}</span>
                <input name="building" value={form.building} onChange={handleChange} />
              </label>
            </div>

            <div className="auth-form__row">
              <label className="auth-field">
                <span>{t('auth.apartment')}</span>
                <input
                  name="apartment"
                  value={form.apartment ?? ''}
                  onChange={handleChange}
                />
              </label>

              <label className="auth-field">
                <span>{t('auth.postalCode')}</span>
                <input name="postalCode" value={form.postalCode} onChange={handleChange} />
              </label>
            </div>
          </fieldset>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? t('auth.registerPending') : t('auth.createAccount')}
          </button>

          <p className="auth-card__footer">
            {t('auth.haveAccount')} <Link to="/login">{t('auth.login')}</Link>
          </p>
        </form>
      </div>
    </section>
  );
}
