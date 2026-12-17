import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/auth';
import { apiRequest } from './httpClient';

/** Отправляет запрос на регистрацию нового пользователя */
export function registerUser(payload: RegisterRequest): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Отправляет запрос на авторизацию по email или логину */
export function loginUser(payload: LoginRequest): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}