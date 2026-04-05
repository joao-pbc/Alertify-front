export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  telegramChatId?: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  name: string;
}

export interface JwtPayload {
  sub: string;
  name?: string;
  email?: string;
  exp: number;
  iat: number;
}
