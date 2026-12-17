import { useState } from "react";
import { Text, View } from "react-native";

import { useAuth } from "../auth/AuthContext";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Chip } from "../components/ui/Chip";
import { LoadingState } from "../components/ui/LoadingState";
import { Screen } from "../components/ui/Screen";
import { useFormData } from "../hooks/useFormData";
import { useTheme } from "../theme/ThemeContext";
import { equipmentLabel, injuryLabel, levelLabel, muscleLabel } from "../utils/labels";

const MAX_TARGET_MUSCLES = 8;

export function GeneratorScreen() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const { user } = useAuth();
  const { data: formData, loading, error, reload } = useFormData();
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleMuscle = (muscle: string) => {
    setNotice(null);
    if (selectedMuscles.includes(muscle)) {
      setSelectedMuscles(selectedMuscles.filter((item) => item !== muscle));
      return;
    }
    if (selectedMuscles.length >= MAX_TARGET_MUSCLES) {
      setNotice(`Можно выбрать не более ${MAX_TARGET_MUSCLES} целевых мышц.`);
      return;
    }
    setSelectedMuscles([...selectedMuscles, muscle]);
  };

  return (
    <Screen testID="generator-screen">
      <Text
        accessibilityRole="header"
        style={{
          color: colors.text,
          fontSize: theme.fonts.h1,
          lineHeight: theme.lineHeights.h1,
          fontWeight: "700",
        }}
      >
        Генератор тренировки
      </Text>

      <AlertBanner
        kind="info"
        message="Быстрый старт: выберите целевые мышцы. Подбор безопасного плана (POST /api/workouts/generate) будет подключён на следующем этапе."
      />

      <Card>
        <Text
          style={{
            color: colors.text,
            fontSize: theme.fonts.h3,
            lineHeight: theme.lineHeights.h3,
            fontWeight: "700",
          }}
        >
          Ваши параметры
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: theme.fonts.small,
            lineHeight: theme.lineHeights.small,
          }}
        >
          Уровень: {levelLabel(user?.level)}
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: theme.fonts.small,
            lineHeight: theme.lineHeights.small,
          }}
        >
          Инвентарь:{" "}
          {user && user.equipment.length > 0
            ? user.equipment.map(equipmentLabel).join(", ")
            : "не указан (настройте в профиле)"}
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: theme.fonts.small,
            lineHeight: theme.lineHeights.small,
          }}
        >
          Ограничения:{" "}
          {user && user.injuries.length > 0
            ? user.injuries.map(injuryLabel).join(", ")
            : "без ограничений"}
        </Text>
      </Card>

      {loading ? <LoadingState label="Загружаем список мышц…" /> : null}
      {!loading && error ? (
        <>
          <AlertBanner kind="error" message={error} />
          <Button title="Повторить" variant="secondary" onPress={reload} />
        </>
      ) : null}

      {!loading && !error && formData ? (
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
            Целевые мышцы
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: theme.fonts.small,
              lineHeight: theme.lineHeights.small,
            }}
          >
            Выбрано: {selectedMuscles.length} из {MAX_TARGET_MUSCLES}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {formData.muscles.map((muscle) => (
              <Chip
                key={muscle}
                label={muscleLabel(muscle)}
                selected={selectedMuscles.includes(muscle)}
                onPress={() => toggleMuscle(muscle)}
                kind="muscle"
                testID={`generator-muscle-${muscle}`}
              />
            ))}
          </View>
        </Card>
      ) : null}

      {notice ? <AlertBanner kind="warning" message={notice} /> : null}

      <Button
        title="Создать программу"
        disabled={selectedMuscles.length === 0}
        onPress={() =>
          setNotice(
            "Генерация безопасного плана (POST /api/workouts/generate) будет подключена на следующем этапе. Выбранные мышцы: " +
              selectedMuscles.map(muscleLabel).join(", ")
          )
        }
        testID="generator-submit-button"
      />
    </Screen>
  );
}
