import { useState } from "react";
import { Text, View } from "react-native";

import { useAuth } from "../auth/AuthContext";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Chip } from "../components/ui/Chip";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { useTheme } from "../theme/ThemeContext";
import { formatApiError, validateRegisterForm, type FieldErrors } from "../utils/validation";

type RegisterScreenProps = {
  onNavigateLogin: () => void;
};

export function RegisterScreen({ onNavigateLogin }: RegisterScreenProps) {
  const { theme, largeText, toggleLargeText } = useTheme();
  const { register } = useAuth();
  const { colors, spacing } = theme;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setFormError(null);
    const validation = validateRegisterForm({ name, email, password, confirmPassword });
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      await register(name, email, password);
    } catch (error) {
      setFormError(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen testID="register-screen">
      <View style={{ gap: spacing.xs, paddingTop: spacing.sm }}>
        <Text
          accessibilityRole="header"
          style={{
            color: colors.text,
            fontSize: theme.fonts.h1,
            lineHeight: theme.lineHeights.h1,
            fontWeight: "700",
          }}
        >
          Регистрация
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontSize: theme.fonts.body,
            lineHeight: theme.lineHeights.body,
          }}
        >
          Создайте аккаунт AI Fitness Coach
        </Text>
      </View>

      <Card>
        <TextField
          label="Имя"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setErrors((previous) => ({ ...previous, name: undefined }));
          }}
          error={errors.name}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          placeholder="Как к вам обращаться"
          testID="register-name-input"
        />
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
          testID="register-email-input"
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
          autoComplete="new-password"
          textContentType="newPassword"
          placeholder="От 8 до 128 символов"
          testID="register-password-input"
        />
        <TextField
          label="Повторите пароль"
          value={confirmPassword}
          onChangeText={(value) => {
            setConfirmPassword(value);
            setErrors((previous) => ({ ...previous, confirmPassword: undefined }));
          }}
          error={errors.confirmPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          placeholder="Ещё раз тот же пароль"
          testID="register-confirm-password-input"
        />

        {formError ? <AlertBanner kind="error" message={formError} /> : null}

        <Button
          title="Зарегистрироваться"
          loading={submitting}
          loadingTitle="Создание аккаунта…"
          onPress={() => {
            void handleSubmit();
          }}
          testID="register-submit-button"
        />
      </Card>

      <View style={{ alignItems: "center", gap: spacing.sm }}>
        <Button
          title="Уже есть аккаунт? Войти"
          variant="secondary"
          onPress={onNavigateLogin}
          style={{ alignSelf: "stretch" }}
          testID="go-to-login-button"
        />
        <Chip
          label="Крупный шрифт (режим 55+)"
          selected={largeText}
          onPress={toggleLargeText}
          kind="muscle"
          testID="register-large-text-toggle"
        />
      </View>
    </Screen>
  );
}
