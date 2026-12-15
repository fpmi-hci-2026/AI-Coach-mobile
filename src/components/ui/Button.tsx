import type { StyleProp, ViewStyle } from "react-native";
import { Pressable, Text } from "react-native";

import { useTheme } from "../../theme/ThemeContext";

type ButtonVariant = "primary" | "secondary" | "success" | "danger";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  loadingTitle?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  loadingTitle,
  disabled = false,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing } = theme;
  const isDisabled = disabled || loading;

  const palette: Record<ButtonVariant, { bg: string; border: string; text: string }> = {
    primary: { bg: colors.primary, border: colors.primary, text: colors.white },
    secondary: { bg: colors.surface, border: colors.borderStrong, text: colors.textSecondary },
    success: { bg: colors.success, border: colors.success, text: colors.white },
    danger: { bg: colors.dangerSoft, border: colors.dangerBorder, text: colors.danger },
  };
  const chosen = palette[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        {
          minHeight: theme.touchMin,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
          borderRadius: radii.md,
          borderWidth: 1,
          borderColor: chosen.border,
          backgroundColor: chosen.bg,
          alignItems: "center",
          justifyContent: "center",
          opacity: isDisabled ? 0.55 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.99 : 1 }],
        },
        style,
      ]}
    >
      <Text
        style={{
          color: chosen.text,
          fontSize: theme.fonts.button,
          lineHeight: theme.lineHeights.button,
          fontWeight: "700",
          textAlign: "center",
        }}
      >
        {loading ? loadingTitle ?? "Подождите…" : title}
      </Text>
    </Pressable>
  );
}
