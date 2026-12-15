import { describe, expect, it } from "vitest";

import { ApiError } from "../api/client";
import {
  formatApiError,
  validateEmail,
  validateLoginForm,
  validateName,
  validatePassword,
  validateRegisterForm,
} from "./validation";
import {
  equipmentLabel,
  injuryLabel,
  levelLabel,
  muscleLabel,
  typeLabel,
} from "./labels";

describe("валидация форм", () => {
  it("проверяет e-mail", () => {
    expect(validateEmail("anna@example.com")).toBeUndefined();
    expect(validateEmail("  anna@example.com  ")).toBeUndefined();
    expect(validateEmail("")).toBe("Введите e-mail");
    expect(validateEmail("not-an-email")).toContain("корректный e-mail");
    expect(validateEmail("anna@example")).toContain("корректный e-mail");
  });

  it("проверяет пароль 8–128 символов", () => {
    expect(validatePassword("1234567")).toContain("не менее 8");
    expect(validatePassword("12345678")).toBeUndefined();
    expect(validatePassword("x".repeat(128))).toBeUndefined();
    expect(validatePassword("x".repeat(129))).toContain("превышать 128");
    expect(validatePassword("")).toBe("Введите пароль");
  });

  it("проверяет имя", () => {
    expect(validateName("Анна")).toBeUndefined();
    expect(validateName("   ")).toBe("Введите имя");
    expect(validateName("А".repeat(101))).toContain("100");
  });

  it("validateLoginForm возвращает ошибки только по невалидным полям", () => {
    expect(validateLoginForm({ email: "anna@example.com", password: "Password123!" })).toEqual({});
    expect(validateLoginForm({ email: "", password: "short" })).toEqual({
      email: "Введите e-mail",
      password: "Пароль должен содержать не менее 8 символов",
    });
  });

  it("validateRegisterForm проверяет совпадение паролей", () => {
    const valid = {
      name: "Анна",
      email: "anna@example.com",
      password: "Password123!",
      confirmPassword: "Password123!",
    };
    expect(validateRegisterForm(valid)).toEqual({});
    expect(validateRegisterForm({ ...valid, confirmPassword: "" })).toEqual({
      confirmPassword: "Повторите пароль",
    });
    expect(validateRegisterForm({ ...valid, confirmPassword: "Other123!" })).toEqual({
      confirmPassword: "Пароли не совпадают",
    });
  });
});

describe("formatApiError и подписи", () => {
  it("форматирует ApiError, Error и неизвестную ошибку", () => {
    expect(formatApiError(new ApiError(401, "Неверный email или пароль"))).toBe(
      "Неверный email или пароль"
    );
    expect(formatApiError(new ApiError(0, "Нет сети"))).toBe("Нет сети");
    expect(formatApiError(new Error("boom"))).toBe("boom");
    expect(formatApiError("unknown")).toContain("Произошла ошибка");
  });

  it("переводит значения API в русские подписи", () => {
    expect(muscleLabel("Chest")).toBe("Грудь");
    expect(muscleLabel("Unknown")).toBe("Unknown");
    expect(equipmentLabel("Body Only")).toBe("Вес тела");
    expect(equipmentLabel("None")).toBe("Без инвентаря");
    expect(levelLabel("Beginner")).toBe("Новичок");
    expect(levelLabel(null)).toBe("Не указан");
    expect(injuryLabel("Spine (Позвоночник)")).toBe("Позвоночник");
    expect(typeLabel("Strength")).toBe("Силовые");
  });
});
