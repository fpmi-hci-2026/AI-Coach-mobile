import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { api } from "../api";
import type { Exercise } from "../api/client";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { LoadingState } from "../components/ui/LoadingState";
import { Screen } from "../components/ui/Screen";
import { useTheme } from "../theme/ThemeContext";
import { equipmentLabel, levelLabel, muscleLabel, typeLabel } from "../utils/labels";
import { formatApiError } from "../utils/validation";

type ExerciseDetailsScreenProps = {
  exerciseId: number;
  onBack: () => void;
};

const SAFETY_FLAGS: { key: string; label: string }[] = [
  { key: "Spine_Load", label: "Осевая нагрузка на позвоночник" },
  { key: "Knee_Load", label: "Нагрузка на колени" },
  { key: "Overhead_Mvmt", label: "Движения над головой" },
];

export function ExerciseDetailsScreen({ exerciseId, onBack }: ExerciseDetailsScreenProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getExercise(exerciseId)
      .then((data) => {
        if (active) setExercise(data);
      })
      .catch((err: unknown) => {
        if (active) setError(formatApiError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [exerciseId, reloadKey]);

  const safetyRows = exercise
    ? SAFETY_FLAGS.filter((flag) => flag.key in exercise.features).map((flag) => ({
        label: flag.label,
        value: Number(exercise.features[flag.key]),
      }))
    : [];

  return (
    <Screen testID="exercise-details-screen">
      <Button
        title="← Назад к каталогу"
        variant="secondary"
        onPress={onBack}
        style={{ alignSelf: "flex-start" }}
        testID="exercise-details-back-button"
      />
      <Text
        accessibilityRole="header"
        style={{
          color: colors.text,
          fontSize: theme.fonts.h1,
          lineHeight: theme.lineHeights.h1,
          fontWeight: "700",
        }}
      >
        Карточка упражнения
      </Text>

      {loading ? <LoadingState label="Загружаем упражнение…" /> : null}

      {!loading && error ? (
        <>
          <AlertBanner kind="error" message={error} />
          <Button title="Повторить" variant="secondary" onPress={() => setReloadKey((key) => key + 1)} />
        </>
      ) : null}

      {!loading && !error && exercise ? (
        <>
          <Card>
            <Text
              style={{
                color: colors.text,
                fontSize: theme.fonts.h2,
                lineHeight: theme.lineHeights.h2,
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
              {muscleLabel(exercise.body_part)} · {equipmentLabel(exercise.equipment)} ·{" "}
              {levelLabel(exercise.level)}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              <View
                style={{
                  backgroundColor: colors.primaryChip,
                  borderRadius: theme.radii.pill,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs,
                }}
              >
                <Text style={{ color: colors.primaryDark, fontSize: theme.fonts.caption, fontWeight: "700" }}>
                  {typeLabel(exercise.type)}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: colors.successSoft,
                  borderRadius: theme.radii.pill,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs,
                }}
              >
                <Text style={{ color: colors.successText, fontSize: theme.fonts.caption, fontWeight: "700" }}>
                  {exercise.is_compound ? "Базовое (Compound)" : "Изолирующее (Isolation)"}
                </Text>
              </View>
            </View>
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: theme.fonts.body,
                lineHeight: theme.lineHeights.body,
              }}
            >
              {exercise.desc ?? "Описание техники для этого упражнения не указано."}
            </Text>
          </Card>

          {safetyRows.length > 0 ? (
            <Card>
              <Text
                accessibilityRole="header"
                style={{
                  color: colors.text,
                  fontSize: theme.fonts.h3,
                  lineHeight: theme.lineHeights.h3,
                  fontWeight: "700",
                }}
              >
                Параметры безопасности
              </Text>
              {safetyRows.map((row) => (
                <View
                  key={row.label}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: spacing.sm,
                    flexWrap: "wrap",
                  }}
                >
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontSize: theme.fonts.small,
                      lineHeight: theme.lineHeights.small,
                      flexShrink: 1,
                    }}
                  >
                    {row.label}
                  </Text>
                  <Text
                    style={{
                      color: row.value === 0 ? colors.successText : colors.warningText,
                      fontSize: theme.fonts.small,
                      lineHeight: theme.lineHeights.small,
                      fontWeight: "700",
                    }}
                  >
                    {row.value === 0 ? "Нет ✓" : "Есть ⚠"}
                  </Text>
                </View>
              ))}
            </Card>
          ) : null}

          <Button title="Вернуться в каталог" variant="secondary" onPress={onBack} />
        </>
      ) : null}
    </Screen>
  );
}
