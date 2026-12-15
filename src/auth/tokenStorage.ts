import { secureStorage, type KeyValueStorage } from "../storage/secureStorage";

/** Ключ JWT в защищённом хранилище (допустимые символы SecureStore: буквы, цифры, . - _). */
export const TOKEN_STORAGE_KEY = "ai-coach.access_token";

export type TokenStorage = {
  getToken(): Promise<string | null>;
  saveToken(token: string): Promise<void>;
  clearToken(): Promise<void>;
};

export function createTokenStorage(storage: KeyValueStorage = secureStorage): TokenStorage {
  return {
    getToken: () => storage.getItem(TOKEN_STORAGE_KEY),
    saveToken: (token: string) => storage.setItem(TOKEN_STORAGE_KEY, token),
    clearToken: () => storage.removeItem(TOKEN_STORAGE_KEY),
  };
}

export const tokenStorage = createTokenStorage();
