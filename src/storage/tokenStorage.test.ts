import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  store: new Map<string, string>(),
  state: { available: true, failSet: false },
}));

vi.mock("expo-secure-store", () => ({
  isAvailableAsync: async () => mocks.state.available,
  getItemAsync: async (key: string) => mocks.store.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    if (mocks.state.failSet) {
      throw new Error("secure store error");
    }
    mocks.store.set(key, value);
  },
  deleteItemAsync: async (key: string) => {
    mocks.store.delete(key);
  },
}));

import { createTokenStorage, TOKEN_STORAGE_KEY, tokenStorage } from "../auth/tokenStorage";
import { secureStorage, type KeyValueStorage } from "./secureStorage";

describe("tokenStorage", () => {
  beforeEach(() => {
    mocks.store.clear();
    mocks.state.available = true;
    mocks.state.failSet = false;
  });

  it("сохраняет, читает и удаляет JWT через SecureStore", async () => {
    expect(await tokenStorage.getToken()).toBeNull();

    await tokenStorage.saveToken("jwt-token-123");
    expect(mocks.store.get(TOKEN_STORAGE_KEY)).toBe("jwt-token-123");
    expect(await tokenStorage.getToken()).toBe("jwt-token-123");

    await tokenStorage.clearToken();
    expect(mocks.store.has(TOKEN_STORAGE_KEY)).toBe(false);
    expect(await tokenStorage.getToken()).toBeNull();
  });

  it("createTokenStorage работает с произвольным хранилищем", async () => {
    const data = new Map<string, string>();
    const memory: KeyValueStorage = {
      getItem: async (key) => data.get(key) ?? null,
      setItem: async (key, value) => {
        data.set(key, value);
      },
      removeItem: async (key) => {
        data.delete(key);
      },
    };
    const storage = createTokenStorage(memory);

    await storage.saveToken("abc");
    expect(await storage.getToken()).toBe("abc");
    expect(data.get(TOKEN_STORAGE_KEY)).toBe("abc");
    await storage.clearToken();
    expect(await storage.getToken()).toBeNull();
  });

  it("secureStorage использует память как fallback без нативного модуля", async () => {
    mocks.state.available = false;

    await secureStorage.setItem("fallback-key", "value");
    expect(await secureStorage.getItem("fallback-key")).toBe("value");
    await secureStorage.removeItem("fallback-key");
    expect(await secureStorage.getItem("fallback-key")).toBeNull();
  });

  it("secureStorage переживает ошибку записи SecureStore", async () => {
    mocks.state.failSet = true;

    await secureStorage.setItem("error-key", "saved-in-memory");
    expect(await secureStorage.getItem("error-key")).toBe("saved-in-memory");
    await secureStorage.removeItem("error-key");
    expect(await secureStorage.getItem("error-key")).toBeNull();
  });
});
