import { API_ORIGIN } from './axiosInstance';
const TOKEN_STORAGE_KEY = 'fresh_auth_token';
const USER_STORAGE_KEY = 'fresh_auth_user';

/** Сохраняет JWT-токен и данные пользователя в localStorage после входа или регистрации */
export function saveAuthSession(auth: {
  token: string;
  userId: number;
  email: string;
  login: string;
  role: string;
}): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, auth.token);
  localStorage.setItem(
    USER_STORAGE_KEY,
    JSON.stringify({
      userId: auth.userId,
      email: auth.email,
      login: auth.login,
      role: auth.role,
    })
  );
}

/** Возвращает сохранённый JWT-токен или null, если пользователь не авторизован */
export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/** Очищает токен и профиль пользователя из localStorage при выходе (Logout) */
export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

// Читает сохранённые данные пользователя из localStorage
export function getAuthUser(): { userId: number; email: string; login: string; role: string } | null {
  const raw = localStorage.getItem('fresh_auth_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Обёртка над fetch: автоматически подставляет Content-Type,
 * заголовок Authorization: Bearer <token> и парсит ошибки формата { message } от API.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  baseUrl: string = API_ORIGIN
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  // Подставляет Bearer-токен во все запросы, если пользователь авторизован
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  // Пытается распарсить JSON-тело ответа (как для данных, так и для ошибок API)
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
        ? data.message
        : `Ошибка запроса (${response.status})`;
    throw new Error(errorMessage);
  }

  return data as T;
}