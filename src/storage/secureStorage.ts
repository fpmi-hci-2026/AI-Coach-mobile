import * as SecureStore from "expo-secure-store";

/** Минимальный интерфейс хранилища ключ-значение (удобно подменять в тестах). */
export type KeyValueStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

// Запасное хранилище в памяти для платформ, где SecureStore недоступен (например, web).
const memoryFallback = new Map<string, string>();

async function isNativeStoreAvailable(): Promise<boolean> {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

/**
 * Безопасное хранилище на базе expo-secure-store (Keychain / Android Keystore).
 * Если нативный модуль недоступен или вернул ошибку, используется память процесса,
 * чтобы приложение не падало (на web/в тестах).
 */
export const secureStorage: KeyValueStorage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (await isNativeStoreAvailable()) {
        const value = await SecureStore.getItemAsync(key);
        if (value !== null) {
          return value;
        }
      }
    } catch {
      // Переходим к резервному хранилищу.
    }
    return memoryFallback.get(key) ?? null;
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      if (await isNativeStoreAvailable()) {
        await SecureStore.setItemAsync(key, value);
        memoryFallback.delete(key);
        return;
      }
    } catch {
      // Переходим к резервному хранилищу.
    }
    memoryFallback.set(key, value);
  },

  async removeItem(key: string): Promise<void> {
    memoryFallback.delete(key);
    try {
      if (await isNativeStoreAvailable()) {
        await SecureStore.deleteItemAsync(key);
      }
    } catch {
      // Запись уже удалена из резервного хранилища.
    }
  },
};
