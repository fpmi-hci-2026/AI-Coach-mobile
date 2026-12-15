import { tokenStorage } from "../auth/tokenStorage";
import { createApiClient, getApiBaseUrl } from "./client";

/** Единый API-клиент приложения: JWT берётся из безопасного хранилища. */
export const api = createApiClient({
  getToken: () => tokenStorage.getToken(),
});

export const API_BASE_URL = getApiBaseUrl();
