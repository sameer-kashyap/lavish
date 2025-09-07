import { apiRequest } from "./queryClient";

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  roomId?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await apiRequest("POST", "/api/login", credentials);
  return response.json();
};

export const getStoredToken = (): string | null => {
  return localStorage.getItem("auth_token");
};

export const setStoredToken = (token: string): void => {
  localStorage.setItem("auth_token", token);
};

export const removeStoredToken = (): void => {
  localStorage.removeItem("auth_token");
};

export const logout = (): void => {
  removeStoredToken();
  window.location.href = "/login";
};
