import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Exercise } from "../api/client";
import { useTheme } from "../theme/ThemeContext";
import { equipmentLabel, levelLabel, muscleLabel, typeLabel } from "../utils/labels";

type ExerciseCardProps = {
  exercise: Exercise;
  onPress: () => void;
};

export function ExerciseCard({ exercise, onPress }: ExerciseCardProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing } = theme;
  const meta = [
    muscleLabel(exercise.body_part),
    equipmentLabel(exercise.equipment),
    levelLabel(exercise.level),
  ].join(" · ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${exercise.title}. ${meta}. Открыть карточку упражнения`}
      onPress={onPress}
      testID={`exercise-card-${exercise.id}`}
      style={({ pressed }) => ({
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: radii.lg,
        padding: spacing.lg,
        gap: spacing.xs,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={styles.badgeRow}>
        <View
          style={{
            backgroundColor: colors.primaryChip,
            borderRadius: radii.pill,
            paddingHorizontal: spacing.sm + 2,
            paddingVertical: spacing.xs,
          }}
        >
          <Text
            style={{
              color: colors.primaryDark,
              fontSize: theme.fonts.caption,
              lineHeight: theme.lineHeights.caption,
              fontWeight: "700",
            }}
          >
            {typeLabel(exercise.type)}
          </Text>
        </View>
        <Text
          style={{
            color: colors.primary,
            fontSize: theme.fonts.small,
            fontWeight: "600",
          }}
        >
          Подробнее →
        </Text>
      </View>
      <Text
        style={{
          color: colors.text,
          fontSize: theme.fonts.h3,
          lineHeight: theme.lineHeights.h3,
          fontWeight: "700",
        }}
      >
        {exercise.title}
      </Text>
      <Text
        style={{
          color: colors.textMuted,
          fontSize: theme.fonts.small,
          lineHeight: theme.lineHeights.small,
        }}
      >
        {meta}
      </Text>
      {exercise.desc ? (
        <Text
          numberOfLines={2}
          style={{
            color: colors.textSecondary,
            fontSize: theme.fonts.body,
            lineHeight: theme.lineHeights.body,
          }}
        >
          {exercise.desc}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
});
