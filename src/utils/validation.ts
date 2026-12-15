import { isApiError } from "../api/client";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) {
    return "Введите e-mail";
  }
  if (!EMAIL_PATTERN.test(value)) {
    return "Введите корректный e-mail, например name@example.com";
  }
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) {
    return "Введите пароль";
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Пароль должен содержать не менее ${PASSWORD_MIN_LENGTH} символов`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Пароль не должен превышать ${PASSWORD_MAX_LENGTH} символов`;
  }
  return undefined;
}

export function validateName(name: string): string | undefined {
  const value = name.trim();
  if (!value) {
    return "Введите имя";
  }
  if (value.length > 100) {
    return "Имя не должно превышать 100 символов";
  }
  return undefined;
}

export type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export type LoginFormValues = {
  email: string;
  password: string;
};

export type RegisterFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function validateLoginForm(values: LoginFormValues): FieldErrors {
  const errors: FieldErrors = {};
  const email = validateEmail(values.email);
  const password = validatePassword(values.password);
  if (email) errors.email = email;
  if (password) errors.password = password;
  return errors;
}

export function validateRegisterForm(values: RegisterFormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = validateName(values.name);
  const email = validateEmail(values.email);
  const password = validatePassword(values.password);
  if (name) errors.name = name;
  if (email) errors.email = email;
  if (password) errors.password = password;
  if (!values.confirmPassword) {
    errors.confirmPassword = "Повторите пароль";
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Пароли не совпадают";
  }
  return errors;
}

/** Преобразует ошибку API/сети в понятный пользователю текст. */
export function formatApiError(error: unknown): string {
  if (isApiError(error)) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Произошла ошибка. Попробуйте ещё раз.";
}
