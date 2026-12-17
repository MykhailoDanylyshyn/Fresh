/** Тело запроса на регистрацию (соответствует RegisterRequest на бэкенде) */
export interface RegisterRequest {
  firstName: string;
  lastName: string;
  login: string;
  email: string;
  phone: string;
  password: string;
  country?: string;
  city?: string;
  street?: string;
  building?: string;
  apartment?: string | null;
  postalCode?: string;
}

/** Тело запроса на вход (соответствует LoginRequest на бэкенде) */
export interface LoginRequest {
  emailOrUserName: string;
  password: string;
}

/** Ответ сервера при успешном входе или регистрации (AuthResponse) */
export interface AuthResponse {
  userId: number;
  email: string;
  login: string;
  role: string;
  token: string;
}