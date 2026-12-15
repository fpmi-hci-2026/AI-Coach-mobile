import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { api } from "../api";
import { ApiError, type ApiClient, type ProfileUpdate, type UserOut } from "../api/client";
import { tokenStorage, type TokenStorage } from "./tokenStorage";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  status: AuthStatus;
  user: UserOut | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (update: ProfileUpdate) => Promise<UserOut>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
  client?: ApiClient;
  storage?: TokenStorage;
};

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function AuthProvider({ children, client = api, storage = tokenStorage }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<UserOut | null>(null);

  // Восстановление сессии при старте: токен из SecureStore → GET /api/users/me.
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const token = await storage.getToken();
        if (!token) {
          if (active) setStatus("unauthenticated");
          return;
        }
        try {
          const me = await client.getMe();
          if (active) {
            setUser(me);
            setStatus("authenticated");
          }
        } catch (error) {
          // Просроченный/невалидный JWT (401) или ошибка сети: сессия не восстанавливается.
          if (isUnauthorized(error)) {
            await storage.clearToken();
          }
          if (active) {
            setUser(null);
            setStatus("unauthenticated");
          }
        }
      } catch {
        if (active) {
          setUser(null);
          setStatus("unauthenticated");
        }
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [client, storage]);

  const login = useCallback(
    async (email: string, password: string) => {
      const token = await client.login(email, password);
      await storage.saveToken(token.access_token);
      try {
        const me = await client.getMe();
        setUser(me);
        setStatus("authenticated");
      } catch (error) {
        await storage.clearToken();
        throw error;
      }
    },
    [client, storage]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await client.register({ name: name.trim(), email: email.trim(), password });
      // После успешной регистрации сразу выполняем вход, чтобы не заставлять вводить пароль дважды.
      await login(email, password);
    },
    [client, login]
  );

  const logout = useCallback(async () => {
    await storage.clearToken();
    setUser(null);
    setStatus("unauthenticated");
  }, [storage]);

  const refreshUser = useCallback(async () => {
    try {
      const me = await client.getMe();
      setUser(me);
    } catch (error) {
      if (isUnauthorized(error)) {
        await logout();
      }
      throw error;
    }
  }, [client, logout]);

  const updateProfile = useCallback(
    async (update: ProfileUpdate) => {
      try {
        const updated = await client.updateProfile(update);
        setUser(updated);
        return updated;
      } catch (error) {
        if (isUnauthorized(error)) {
          await logout();
        }
        throw error;
      }
    },
    [client, logout]
  );

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout, refreshUser, updateProfile }),
    [status, user, login, register, logout, refreshUser, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider");
  }
  return context;
}
