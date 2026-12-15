import { describe, expect, it } from "vitest";

import {
  ApiError,
  NETWORK_ERROR_MESSAGE,
  buildQuery,
  createApiClient,
  formatErrorDetail,
  getApiBaseUrl,
  parseContentRangeTotal,
  type ApiResponseLike,
  type FetchInit,
} from "./client";

type Call = { url: string; init?: FetchInit };

function fakeResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {}
): ApiResponseLike {
  const text =
    body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name: string) {
        const found = Object.keys(headers).find(
          (key) => key.toLowerCase() === name.toLowerCase()
        );
        return found ? headers[found] : null;
      },
    },
    text: async () => text,
  };
}

function setup(
  handler: (url: string, init?: FetchInit) => ApiResponseLike | Promise<ApiResponseLike>,
  token: string | null = "jwt-token"
) {
  const calls: Call[] = [];
  const client = createApiClient({
    baseUrl: "http://api.test/",
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return handler(url, init);
    },
    getToken: async () => token,
  });
  return { client, calls };
}

describe("API client: auth", () => {
  it("login отправляет form-urlencoded username/password без Authorization", async () => {
    const { client, calls } = setup(() =>
      fakeResponse(200, { access_token: "abc", token_type: "bearer" })
    );

    const token = await client.login(" Anna@Example.com ", "Password123!");

    expect(token).toEqual({ access_token: "abc", token_type: "bearer" });
    expect(calls[0].url).toBe("http://api.test/api/users/login");
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.headers?.["Content-Type"]).toBe("application/x-www-form-urlencoded");
    expect(calls[0].init?.headers?.Authorization).toBeUndefined();
    expect(calls[0].init?.body).toContain("username=Anna%40Example.com");
    expect(calls[0].init?.body).toContain("password=Password123!");
  });

  it("register отправляет JSON UserCreate", async () => {
    const { client, calls } = setup(() =>
      fakeResponse(201, {
        id: 1,
        name: "Анна",
        email: "anna@example.com",
        role: "user",
        level: null,
        equipment: [],
        injuries: [],
      })
    );

    const user = await client.register({
      name: "Анна",
      email: "anna@example.com",
      password: "Password123!",
    });

    expect(user.id).toBe(1);
    expect(calls[0].url).toBe("http://api.test/api/users/register");
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.headers?.["Content-Type"]).toBe("application/json");
    expect(JSON.parse(calls[0].init?.body ?? "{}")).toEqual({
      name: "Анна",
      email: "anna@example.com",
      password: "Password123!",
    });
  });

  it("getMe и updateProfile передают Bearer-токен", async () => {
    const user = {
      id: 2,
      name: "Анна",
      email: "anna@example.com",
      role: "user",
      level: "Beginner",
      equipment: ["Body Only"],
      injuries: [],
    };
    const { client, calls } = setup((url) =>
      url.endsWith("/profile") ? fakeResponse(200, user) : fakeResponse(200, user)
    );

    await client.getMe();
    await client.updateProfile({ level: "Beginner", equipment: ["Body Only"], injuries: [] });

    expect(calls[0].url).toBe("http://api.test/api/users/me");
    expect(calls[0].init?.method).toBe("GET");
    expect(calls[0].init?.headers?.Authorization).toBe("Bearer jwt-token");

    expect(calls[1].url).toBe("http://api.test/api/users/me/profile");
    expect(calls[1].init?.method).toBe("PUT");
    expect(calls[1].init?.headers?.Authorization).toBe("Bearer jwt-token");
    expect(JSON.parse(calls[1].init?.body ?? "{}")).toEqual({
      level: "Beginner",
      equipment: ["Body Only"],
      injuries: [],
    });
  });

  it("без токена не добавляет Authorization", async () => {
    const { client, calls } = setup(() => fakeResponse(401, { detail: "bad" }), null);

    await expect(client.getMe()).rejects.toMatchObject({ status: 401 });
    expect(calls[0].init?.headers?.Authorization).toBeUndefined();
  });

  it("password-reset и confirm вызывают свои маршруты", async () => {
    const { client, calls } = setup((url) =>
      url.endsWith("/confirm")
        ? fakeResponse(200, { detail: "Пароль обновлён" })
        : fakeResponse(202, { detail: "Если аккаунт существует, письмо отправлено" })
    );

    const requested = await client.requestPasswordReset(" anna@example.com ");
    const confirmed = await client.confirmPasswordReset("token-1234567890abcdef", "NewPassword1!");

    expect(requested.detail).toContain("Если аккаунт существует");
    expect(confirmed.detail).toBe("Пароль обновлён");
    expect(calls[0].url).toBe("http://api.test/api/users/password-reset");
    expect(JSON.parse(calls[0].init?.body ?? "{}")).toEqual({ email: "anna@example.com" });
    expect(calls[1].url).toBe("http://api.test/api/users/password-reset/confirm");
    expect(JSON.parse(calls[1].init?.body ?? "{}")).toEqual({
      token: "token-1234567890abcdef",
      new_password: "NewPassword1!",
    });
  });
});

describe("API client: справочники и каталог", () => {
  it("getFormData и getExercise обращаются к публичным маршрутам", async () => {
    const formData = {
      muscles: ["Chest"],
      equipment: ["Body Only"],
      injuries: [],
      levels: ["Beginner"],
      types: ["Strength"],
    };
    const exercise = {
      id: 7,
      title: "Push-up",
      desc: null,
      body_part: "Chest",
      equipment: "Body Only",
      level: "Beginner",
      type: "Strength",
      is_compound: 1,
      features: { Spine_Load: 0 },
    };
    const { client, calls } = setup((url) =>
      url.endsWith("/form-data") ? fakeResponse(200, formData) : fakeResponse(200, exercise)
    );

    expect(await client.getFormData()).toEqual(formData);
    expect(await client.getExercise(7)).toMatchObject({ id: 7 });

    expect(calls[0].url).toBe("http://api.test/api/workouts/form-data");
    expect(calls[0].init?.method).toBe("GET");
    expect(calls[1].url).toBe("http://api.test/api/exercises/7");
  });

  it("searchExercises кодирует параметры и парсит Content-Range", async () => {
    const items = [
      {
        id: 1,
        title: "Bench Press",
        desc: null,
        body_part: "Chest",
        equipment: "Barbell",
        level: "Beginner",
        type: "Strength",
        is_compound: 1,
        features: {},
      },
    ];
    const { client, calls } = setup(() =>
      fakeResponse(200, items, { "Content-Range": "exercises 10-10/2909" })
    );

    const page = await client.searchExercises({
      q: " press ",
      body_part: "Chest",
      equipment: "Body Only",
      level: "Beginner",
      type: "Strength",
      skip: 10,
      limit: 1,
    });

    expect(page.items).toEqual(items);
    expect(page.total).toBe(2909);
    expect(page.contentRange).toBe("exercises 10-10/2909");
    expect(calls[0].url).toContain("/api/exercises?");
    expect(calls[0].url).toContain("q=press");
    expect(calls[0].url).toContain("body_part=Chest");
    expect(calls[0].url).toContain("equipment=Body%20Only");
    expect(calls[0].url).toContain("level=Beginner");
    expect(calls[0].url).toContain("type=Strength");
    expect(calls[0].url).toContain("skip=10");
    expect(calls[0].url).toContain("limit=1");
  });

  it("searchExercises возвращает total=null без Content-Range и пропускает пустые параметры", async () => {
    const { client, calls } = setup(() => fakeResponse(200, []));

    const page = await client.searchExercises({ q: "   ", body_part: undefined, limit: 5 });

    expect(page.total).toBeNull();
    expect(page.contentRange).toBeNull();
    expect(calls[0].url).toBe("http://api.test/api/exercises?limit=5");
  });
});

describe("API client: ошибки и утилиты", () => {
  it("преобразует detail-строку и detail-массив FastAPI в ApiError", async () => {
    const stringError = setup(() =>
      fakeResponse(400, { detail: "Пользователь с таким email уже существует" })
    );
    await expect(stringError.client.register({ name: "A", email: "a@b.c", password: "Password1!" })).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      message: "Пользователь с таким email уже существует",
    });

    const arrayError = setup(() =>
      fakeResponse(422, {
        detail: [
          { loc: ["body", "password"], msg: "String should have at least 8 characters", type: "string_too_short" },
          { loc: ["body", "email"], msg: "value is not a valid email address", type: "value_error" },
        ],
      })
    );
    await expect(arrayError.client.login("a@b.c", "x")).rejects.toMatchObject({
      status: 422,
      message:
        "String should have at least 8 characters; value is not a valid email address",
    });
  });

  it("сетевая ошибка и не-JSON ошибка обрабатываются", async () => {
    const network = createApiClient({
      baseUrl: "http://api.test",
      fetchImpl: async () => {
        throw new TypeError("Network request failed");
      },
    });
    await expect(network.getFormData()).rejects.toMatchObject({
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
    });

    const { client } = setup(() => fakeResponse(502, "Bad Gateway"));
    try {
      await client.getFormData();
      throw new Error("ожидалась ошибка");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(502);
      expect((error as ApiError).message).toBe("Bad Gateway");
    }
  });

  it("buildQuery, parseContentRangeTotal, formatErrorDetail, getApiBaseUrl", () => {
    expect(buildQuery({ a: 1, b: null, c: undefined, d: "", e: "x y" })).toBe("?a=1&e=x%20y");
    expect(buildQuery({})).toBe("");
    expect(parseContentRangeTotal("exercises 0-49/2909")).toBe(2909);
    expect(parseContentRangeTotal("exercises */0")).toBe(0);
    expect(parseContentRangeTotal(null)).toBeNull();
    expect(parseContentRangeTotal("garbage")).toBeNull();
    expect(formatErrorDetail("")).toContain("Произошла ошибка");
    expect(formatErrorDetail({ detail: "вложенный detail" })).toBe("вложенный detail");
    expect(formatErrorDetail([{ msg: "one" }, "two", { other: 1 }])).toBe("one; two");
    expect(formatErrorDetail(42)).toContain("Произошла ошибка");
    expect(getApiBaseUrl("http://localhost:8000///")).toBe("http://localhost:8000");
  });
});
