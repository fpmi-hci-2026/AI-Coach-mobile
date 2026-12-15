import { ActivityIndicator, Text, View } from "react-native";

import { useTheme } from "../../theme/ThemeContext";

type LoadingStateProps = {
  label?: string;
};

export function LoadingState({ label = "Загрузка…" }: LoadingStateProps) {
  const { theme } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ alignItems: "center", justifyContent: "center", padding: theme.spacing.xl, gap: theme.spacing.sm }}
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text
        style={{
          color: theme.colors.textMuted,
          fontSize: theme.fonts.body,
          lineHeight: theme.lineHeights.body,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
