import { Pressable, Text } from "react-native";

import { useTheme } from "../../theme/ThemeContext";

type ChipKind = "neutral" | "muscle" | "equipment" | "injury";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  kind?: ChipKind;
  disabled?: boolean;
  testID?: string;
};

/** Чип выбора с зоной касания ≥ 44 px; выбранное состояние дублируется символом ✓. */
export function Chip({
  label,
  selected = false,
  onPress,
  kind = "neutral",
  disabled = false,
  testID,
}: ChipProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing } = theme;

  const selectedBg: Record<ChipKind, string> = {
    neutral: colors.primary,
    muscle: colors.primary,
    equipment: colors.success,
    injury: colors.danger,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        minHeight: theme.touchMin,
        paddingHorizontal: spacing.md + 2,
        paddingVertical: spacing.xs,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: selected ? selectedBg[kind] : colors.border,
        backgroundColor: selected ? selectedBg[kind] : colors.chipBg,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      <Text
        style={{
          color: selected ? colors.white : colors.text,
          fontSize: theme.fonts.small,
          lineHeight: theme.lineHeights.small,
          fontWeight: selected ? "700" : "600",
        }}
      >
        {selected ? `✓ ${label}` : label}
      </Text>
    </Pressable>
  );
}
