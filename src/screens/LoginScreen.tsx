import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { api } from "../api";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Chip } from "../components/ui/Chip";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../theme/ThemeContext";
import {
  formatApiError,
  validateEmail,
  validateLoginForm,
  type FieldErrors,
} from "../utils/validation";

type LoginScreenProps = {
  onNavigateRegister: () => void;
};

export function LoginScreen({ onNavigateRegister }: LoginScreenProps) {
  const { theme, largeText, toggleLargeText } = useTheme();
  const { login } = useAuth();
  const { colors, spacing } = theme;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async () => {
    setFormError(null);
    setInfo(null);
    const validation = validateLoginForm({ email, password });
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (error) {
      setFormError(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetRequest = async () => {
    setFormError(null);
    setInfo(null);
    const emailError = validateEmail(email);
    if (emailError) {
      setErrors((previous) => ({ ...previous, email: emailError }));
      return;
    }
    setErrors((previous) => ({ ...previous, email: undefined }));
    setResetLoading(true);
    try {
      const response = await api.requestPasswordReset(email.trim());
      setInfo(`${response.detail}. В локальной среде токен находится в логе сервера.`);
    } catch (error) {
      setFormError(formatApiError(error));
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <Screen testID="login-screen">
      <View style={{ alignItems: "center", gap: spacing.sm, paddingVertical: spacing.lg }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: colors.white, fontSize: 20, fontWeight: "800" }}>AI</Text>
        </View>
        <Text
          accessibilityRole="header"
          style={{
            color: colors.text,
            fontSize: theme.fonts.h1,
            lineHeight: theme.lineHeights.h1,
            fontWeight: "700",
            textAlign: "center",
          }}
        >
          AI Fitness Coach
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontSize: theme.fonts.body,
            lineHeight: theme.lineHeights.body,
            textAlign: "center",
          }}
        >
          Безопасные персональные тренировки
        </Text>
      </View>

      <Card>
        <TextField
          label="E-mail"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setErrors((previous) => ({ ...previous, email: undefined }));
          }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          placeholder="name@example.com"
          returnKeyType="next"
          testID="login-email-input"
        />
        <TextField
          label="Пароль"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setErrors((previous) => ({ ...previous, password: undefined }));
          }}
          error={errors.password}
          secureToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          textContentType="password"
          placeholder="Не менее 8 символов"
          returnKeyType="done"
          onSubmitEditing={() => {
            void handleSubmit();
          }}
          testID="login-password-input"
        />

        {formError ? <AlertBanner kind="error" message={formError} /> : null}
        {info ? <AlertBanner kind="info" message={info} /> : null}

        <Button
          title="Войти"
          loading={submitting}
          loadingTitle="Вход…"
          onPress={() => {
            void handleSubmit();
          }}
          testID="login-submit-button"
        />

        <View style={styles.linkRow}>
          <Button
            title={resetLoading ? "Отправка…" : "Забыли пароль?"}
            variant="secondary"
            disabled={resetLoading}
            onPress={() => {
              void handleResetRequest();
            }}
            style={{ flex: 1 }}
            testID="login-forgot-button"
          />
        </View>
      </Card>

      <View style={{ alignItems: "center", gap: spacing.sm }}>
        <Button
          title="Нет аккаунта? Зарегистрироваться"
          variant="secondary"
          onPress={onNavigateRegister}
          style={{ alignSelf: "stretch" }}
          testID="go-to-register-button"
        />
        <Chip
          label="Крупный шрифт (режим 55+)"
          selected={largeText}
          onPress={toggleLargeText}
          kind="muscle"
          testID="login-large-text-toggle"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  linkRow: {
    flexDirection: "row",
    gap: 8,
  },
});
