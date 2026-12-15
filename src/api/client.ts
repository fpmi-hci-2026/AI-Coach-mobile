/**
 * HTTP-клиент по замороженному контракту OpenAPI (ЛР7, Спринт 1).
 * Не зависит от Expo/React Native, поэтому легко тестируется в Node/Vitest.
 */

export type UserLevel = "Beginner" | "Intermediate" | "Expert";
export type UserRole = "user" | "admin";

export type UserOut = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  level: UserLevel | null;
  equipment: string[];
  injuries: string[];
};

export type UserCreate = {
  name: string;
  email: string;
  password: string;
};

export type ProfileUpdate = {
  level?: UserLevel | null;
  equipment?: string[] | null;
  injuries?: string[] | null;
};

export type Token = {
  access_token: string;
  token_type: string;
};

export type MessageResponse = {
  detail: string;
};

export type FormData = {
  muscles: string[];
  equipment: string[];
  injuries: string[];
  levels: UserLevel[];
  types: string[];
};

export type Exercise = {
  id: number;
  title: string;
  desc: string | null;
  body_part: string;
  equipment: string;
  level: UserLevel;
  type: string;
  is_compound: number;
  features: Record<string, number | string>;
};

export type ExerciseSearchParams = {
  q?: string;
  body_part?: string;
  equipment?: string;
  level?: UserLevel;
  type?: string;
  skip?: number;
  limit?: number;
};

export type ExercisePage = {
  items: Exercise[];
  total: number | null;
  contentRange: string | null;
};

export type ApiResponseLike = {
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
};

export type FetchInit = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
};

export type FetchLike = (url: string, init?: FetchInit) => Promise<ApiResponseLike>;

export const DEFAULT_API_URL = "http://localhost:8000";
export const NETWORK_ERROR_MESSAGE =
  "Не удалось подключиться к серверу. Проверьте подключение и адрес API.";
export const UNKNOWN_ERROR_MESSAGE = "Произошла ошибка запроса. Попробуйте ещё раз.";

const defaultFetch: FetchLike = (url, init) =>
  fetch(url, init) as unknown as Promise<ApiResponseLike>;

export function formatErrorDetail(detail: unknown): string {
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (item && typeof item === "object" && "msg" in item) {
          return String((item as { msg: unknown }).msg);
        }
        return typeof item === "string" ? item : "";
      })
      .filter((message) => message.trim().length > 0);
    if (messages.length > 0) {
      return messages.join("; ");
    }
  }
  if (detail && typeof detail === "object" && "detail" in detail) {
    return formatErrorDetail((detail as { detail: unknown }).detail);
  }
  return UNKNOWN_ERROR_MESSAGE;
}

export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(status: number, detail: unknown) {
    super(formatErrorDetail(detail));
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getApiBaseUrl(envUrl?: string): string {
  const raw = envUrl ?? process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL;
  return raw.replace(/\/+$/, "");
}

/** Собирает query-строку, пропуская undefined/null/пустые значения. */
export function buildQuery(params: Record<string, string | number | null | undefined>): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }
    const text = String(value);
    if (text === "") {
      continue;
    }
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(text)}`);
  }
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

/** Достаёт общее количество записей из заголовка `Content-Range` (`exercises 0-49/2909`). */
export function parseContentRangeTotal(header: string | null): number | null {
  if (!header) {
    return null;
  }
  const match = /\/(\d+)\s*$/.exec(header);
  return match ? Number(match[1]) : null;
}

export type ApiClientOptions = {
  baseUrl?: string;
  fetchImpl?: FetchLike;
  getToken?: () => Promise<string | null>;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  form?: Record<string, string>;
  auth?: boolean;
  signal?: AbortSignal;
};

type RawResponse<T> = {
  data: T;
  headers: ApiResponseLike["headers"];
};

export class ApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: FetchLike;
  private readonly getToken: () => Promise<string | null>;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = getApiBaseUrl(options.baseUrl);
    this.fetchImpl = options.fetchImpl ?? defaultFetch;
    this.getToken = options.getToken ?? (async () => null);
  }

  private async send<T>(path: string, options: RequestOptions = {}): Promise<RawResponse<T>> {
    const headers: Record<string, string> = { Accept: "application/json" };
    let body: string | undefined;

    if (options.form) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      body = buildQuery(options.form).replace(/^\?/, "");
    } else if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }

    if (options.auth) {
      const token = await this.getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    let response: ApiResponseLike;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method: options.method ?? "GET",
        headers,
        body,
        signal: options.signal,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, NETWORK_ERROR_MESSAGE);
    }

    const raw = await response.text();
    let data: unknown = null;
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        data = raw;
      }
    }

    if (!response.ok) {
      const detail =
        data && typeof data === "object" && "detail" in data
          ? (data as { detail: unknown }).detail
          : data;
      throw new ApiError(response.status, detail);
    }

    return { data: data as T, headers: response.headers };
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const response = await this.send<T>(path, options);
    return response.data;
  }

  register(payload: UserCreate): Promise<UserOut> {
    return this.request<UserOut>("/api/users/register", { method: "POST", body: payload });
  }

  login(email: string, password: string): Promise<Token> {
    return this.request<Token>("/api/users/login", {
      method: "POST",
      form: { username: email.trim(), password },
    });
  }

  getMe(): Promise<UserOut> {
    return this.request<UserOut>("/api/users/me", { auth: true });
  }

  updateProfile(update: ProfileUpdate): Promise<UserOut> {
    return this.request<UserOut>("/api/users/me/profile", {
      method: "PUT",
      body: update,
      auth: true,
    });
  }

  requestPasswordReset(email: string): Promise<MessageResponse> {
    return this.request<MessageResponse>("/api/users/password-reset", {
      method: "POST",
      body: { email: email.trim() },
    });
  }

  confirmPasswordReset(token: string, newPassword: string): Promise<MessageResponse> {
    return this.request<MessageResponse>("/api/users/password-reset/confirm", {
      method: "POST",
      body: { token, new_password: newPassword },
    });
  }

  getFormData(): Promise<FormData> {
    return this.request<FormData>("/api/workouts/form-data");
  }

  async searchExercises(params: ExerciseSearchParams = {}): Promise<ExercisePage> {
    const query = buildQuery({
      q: params.q?.trim() || undefined,
      body_part: params.body_part,
      equipment: params.equipment,
      level: params.level,
      type: params.type,
      skip: params.skip,
      limit: params.limit,
    });
    const response = await this.send<Exercise[]>(`/api/exercises${query}`);
    const contentRange = response.headers.get("Content-Range");
    return {
      items: response.data,
      total: parseContentRangeTotal(contentRange),
      contentRange,
    };
  }

  getExercise(exerciseId: number): Promise<Exercise> {
    return this.request<Exercise>(`/api/exercises/${exerciseId}`);
  }
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  return new ApiClient(options);
}
