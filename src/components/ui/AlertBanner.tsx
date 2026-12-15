import { Text, View } from "react-native";

import { useTheme } from "../../theme/ThemeContext";

type AlertKind = "error" | "success" | "warning" | "info";

type AlertBannerProps = {
  kind?: AlertKind;
  message: string;
};

export function AlertBanner({ kind = "info", message }: AlertBannerProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing } = theme;

  const palette: Record<AlertKind, { bg: string; border: string; text: string; prefix: string }> = {
    error: { bg: colors.dangerSoft, border: colors.dangerBorder, text: colors.danger, prefix: "✕ " },
    success: { bg: colors.successSoft, border: colors.success, text: colors.successText, prefix: "✓ " },
    warning: { bg: colors.warningSoft, border: colors.warning, text: colors.warningText, prefix: "⚠ " },
    info: { bg: colors.primarySoft, border: colors.primaryChip, text: colors.primaryDark, prefix: "ℹ " },
  };
  const chosen = palette[kind];

  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        backgroundColor: chosen.bg,
        borderColor: chosen.border,
        borderWidth: 1,
        borderRadius: radii.md,
        padding: spacing.md,
      }}
    >
      <Text
        style={{
          color: chosen.text,
          fontSize: theme.fonts.small,
          lineHeight: theme.lineHeights.small,
          fontWeight: "600",
        }}
      >
        {chosen.prefix}
        {message}
      </Text>
    </View>
  );
}
