import { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

import { useAuth } from "../auth/AuthContext";
import type { ProfileUpdate, UserLevel } from "../api/client";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Chip } from "../components/ui/Chip";
import { LoadingState } from "../components/ui/LoadingState";
import { Screen } from "../components/ui/Screen";
import { useFormData } from "../hooks/useFormData";
import { useTheme } from "../theme/ThemeContext";
import { equipmentLabel, injuryLabel, levelLabel } from "../utils/labels";
import { formatApiError } from "../utils/validation";

const FALLBACK_LEVELS: UserLevel[] = ["Beginner", "Intermediate", "Expert"];

export function ProfileScreen() {
  const { theme, largeText, toggleLargeText } = useTheme();
  const { colors, spacing } = theme;
  const { user, updateProfile, logout } = useAuth();
  const { data: formData, loading: formLoading, error: formError, reload: reloadForm } = useFormData();

  const userId = user?.id;
  const [draftLevel, setDraftLevel] = useState<UserLevel | null>(user?.level ?? null);
  const [draftEquipment, setDraftEquipment] = useState<string[]>(user?.equipment ?? []);
  const [draftInjuries, setDraftInjuries] = useState<string[]>(user?.injuries ?? []);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setDraftLevel(user.level);
      setDraftEquipment(user.equipment);
      setDraftInjuries(user.injuries);
    }
    // Сбрасываем черновик только при смене пользователя.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  if (!user) {
    return (
      <Screen testID="profile-screen">
        <LoadingState label="Загружаем профиль…" />
      </Screen>
    );
  }

  const levels = formData?.levels ?? FALLBACK_LEVELS;

  const toggleValue = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSavedMessage(null);
    const payload: ProfileUpdate = {
      equipment: draftEquipment,
      injuries: draftInjuries,
    };
    if (draftLevel) {
      payload.level = draftLevel;
    }
    try {
      await updateProfile(payload);
      setSavedMessage("Профиль сохранён");
    } catch (error) {
      setSaveError(formatApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout().catch(() => {
      // Выход всё равно сбрасывает локальное состояние; ошибку хранилища не показываем.
    });
  };

  return (
    <Screen testID="profile-screen">
      <Text
        accessibilityRole="header"
        style={{
          color: colors.text,
          fontSize: theme.fonts.h1,
          lineHeight: theme.lineHeights.h1,
          fontWeight: "700",
        }}
      >
        Мой профиль
      </Text>

      <Card>
        <Text
          style={{
            color: colors.text,
            fontSize: theme.fonts.h2,
            lineHeight: theme.lineHeights.h2,
            fontWeight: "700",
          }}
        >
          {user.name}
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontSize: theme.fonts.body,
            lineHeight: theme.lineHeights.body,
          }}
        >
          {user.email}
        </Text>
        <Text
          style={{
            color: colors.primaryDark,
            fontSize: theme.fonts.small,
            lineHeight: theme.lineHeights.small,
            fontWeight: "600",
          }}
        >
          Роль: {user.role === "admin" ? "Администратор" : "Пользователь"}
        </Text>
      </Card>

      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                color: colors.text,
                fontSize: theme.fonts.body,
                lineHeight: theme.lineHeights.body,
                fontWeight: "600",
              }}
            >
              Крупный шрифт (режим 55+)
            </Text>
            <Text
              style={{
                color: colors.textMuted,
                fontSize: theme.fonts.small,
                lineHeight: theme.lineHeights.small,
              }}
            >
              Увеличивает текст и зоны касания
            </Text>
          </View>
          <Switch
            accessibilityLabel="Крупный шрифт (режим 55+)"
            value={largeText}
            onValueChange={toggleLargeText}
            trackColor={{ false: colors.borderStrong, true: colors.success }}
            thumbColor={colors.white}
          />
        </View>
      </Card>

      {formLoading && !formData ? <LoadingState label="Загружаем справочники…" /> : null}
      {formError && !formData ? (
        <>
          <AlertBanner kind="error" message={formError} />
          <Button title="Повторить" variant="secondary" onPress={reloadForm} />
        </>
      ) : null}

      {formData ? (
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
            Уровень подготовки
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: theme.fonts.small,
              lineHeight: theme.lineHeights.small,
            }}
          >
            Текущий: {levelLabel(draftLevel)}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {levels.map((level) => (
              <Chip
                key={level}
                label={levelLabel(level)}
                selected={draftLevel === level}
                onPress={() => {
                  setDraftLevel(level);
                  setSavedMessage(null);
                }}
                kind="muscle"
                testID={`profile-level-${level}`}
              />
            ))}
          </View>

          <Text
            accessibilityRole="header"
            style={{
              color: colors.text,
              fontSize: theme.fonts.h3,
              lineHeight: theme.lineHeights.h3,
              fontWeight: "700",
              marginTop: spacing.sm,
            }}
          >
            Мой инвентарь
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {formData.equipment.map((item) => (
              <Chip
                key={item}
                label={equipmentLabel(item)}
                selected={draftEquipment.includes(item)}
                onPress={() => {
                  setDraftEquipment((previous) => toggleValue(previous, item));
                  setSavedMessage(null);
                }}
                kind="equipment"
                testID={`profile-equipment-${item}`}
              />
            ))}
          </View>

          <Text
            accessibilityRole="header"
            style={{
              color: colors.text,
              fontSize: theme.fonts.h3,
              lineHeight: theme.lineHeights.h3,
              fontWeight: "700",
              marginTop: spacing.sm,
            }}
          >
            Ограничения и травмы
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: theme.fonts.small,
              lineHeight: theme.lineHeights.small,
            }}
          >
            Не выбирайте ничего, если ограничений нет
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {formData.injuries.map((injury) => (
              <Chip
                key={injury}
                label={injuryLabel(injury)}
                selected={draftInjuries.includes(injury)}
                onPress={() => {
                  setDraftInjuries((previous) => toggleValue(previous, injury));
                  setSavedMessage(null);
                }}
                kind="injury"
                testID={`profile-injury-${injury}`}
              />
            ))}
          </View>

          {saveError ? <AlertBanner kind="error" message={saveError} /> : null}
          {savedMessage ? <AlertBanner kind="success" message={savedMessage} /> : null}

          <Button
            title="Сохранить профиль"
            loading={saving}
            loadingTitle="Сохранение…"
            onPress={() => {
              void handleSave();
            }}
            testID="profile-save-button"
          />
        </Card>
      ) : null}

      <Button
        title="Выйти из аккаунта"
        variant="danger"
        onPress={handleLogout}
        testID="profile-logout-button"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
  },
});
