import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { api } from "../api";
import type { Exercise, UserLevel } from "../api/client";
import { ExerciseCard } from "../components/ExerciseCard";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Chip } from "../components/ui/Chip";
import { LoadingState } from "../components/ui/LoadingState";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { useFormData } from "../hooks/useFormData";
import { useTheme } from "../theme/ThemeContext";
import { equipmentLabel, levelLabel, muscleLabel, typeLabel } from "../utils/labels";
import { formatApiError } from "../utils/validation";
import { ExerciseDetailsScreen } from "./ExerciseDetailsScreen";

const PAGE_SIZE = 10;

type FilterGroupProps = {
  title: string;
  options: string[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  labelFor: (value: string) => string;
  kind: "muscle" | "equipment" | "neutral";
  testIDPrefix: string;
};

function FilterGroup({
  title,
  options,
  selected,
  onSelect,
  labelFor,
  kind,
  testIDPrefix,
}: FilterGroupProps) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text
        style={{
          color: theme.colors.text,
          fontSize: theme.fonts.h4,
          lineHeight: theme.lineHeights.h4,
          fontWeight: "600",
        }}
      >
        {title}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm }}>
        {options.map((option) => (
          <Chip
            key={option}
            label={labelFor(option)}
            selected={selected === option}
            onPress={() => onSelect(selected === option ? null : option)}
            kind={kind}
            testID={`${testIDPrefix}-${option}`}
          />
        ))}
      </View>
    </View>
  );
}

export function CatalogScreen() {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const { data: formData, loading: formLoading, error: formError, reload: reloadForm } = useFormData();

  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [bodyPart, setBodyPart] = useState<string | null>(null);
  const [equipment, setEquipment] = useState<string | null>(null);
  const [level, setLevel] = useState<UserLevel | null>(null);
  const [exerciseType, setExerciseType] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [items, setItems] = useState<Exercise[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestSeq = useRef(0);

  // Небольшая задержка, чтобы не отправлять запрос на каждое нажатие клавиши.
  useEffect(() => {
    const timer = setTimeout(() => setAppliedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setLoadingMore(false);
    setError(null);
    api
      .searchExercises({
        q: appliedQuery || undefined,
        body_part: bodyPart ?? undefined,
        equipment: equipment ?? undefined,
        level: level ?? undefined,
        type: exerciseType ?? undefined,
        skip: 0,
        limit: PAGE_SIZE,
      })
      .then((page) => {
        if (seq !== requestSeq.current) return;
        setItems(page.items);
        setTotal(page.total);
      })
      .catch((err: unknown) => {
        if (seq !== requestSeq.current) return;
        setItems([]);
        setTotal(null);
        setError(formatApiError(err));
      })
      .finally(() => {
        if (seq === requestSeq.current) setLoading(false);
      });
  }, [appliedQuery, bodyPart, equipment, level, exerciseType, reloadKey]);

  if (selectedExerciseId !== null) {
    return (
      <ExerciseDetailsScreen
        exerciseId={selectedExerciseId}
        onBack={() => setSelectedExerciseId(null)}
      />
    );
  }

  const activeFilterCount = [bodyPart, equipment, level, exerciseType].filter(Boolean).length;

  const resetFilters = () => {
    setQuery("");
    setAppliedQuery("");
    setBodyPart(null);
    setEquipment(null);
    setLevel(null);
    setExerciseType(null);
  };

  const loadMore = () => {
    if (loading || loadingMore) return;
    if (total !== null && items.length >= total) return;
    const seq = requestSeq.current;
    setLoadingMore(true);
    setError(null);
    api
      .searchExercises({
        q: appliedQuery || undefined,
        body_part: bodyPart ?? undefined,
        equipment: equipment ?? undefined,
        level: level ?? undefined,
        type: exerciseType ?? undefined,
        skip: items.length,
        limit: PAGE_SIZE,
      })
      .then((page) => {
        if (seq !== requestSeq.current) return;
        setItems((previous) => {
          const known = new Set(previous.map((item) => item.id));
          return [...previous, ...page.items.filter((item) => !known.has(item.id))];
        });
        setTotal(page.total);
      })
      .catch((err: unknown) => {
        if (seq === requestSeq.current) setError(formatApiError(err));
      })
      .finally(() => {
        if (seq === requestSeq.current) setLoadingMore(false);
      });
  };

  return (
    <Screen testID="catalog-screen">
      <View style={{ gap: spacing.xs }}>
        <Text
          accessibilityRole="header"
          style={{
            color: colors.text,
            fontSize: theme.fonts.h1,
            lineHeight: theme.lineHeights.h1,
            fontWeight: "700",
          }}
        >
          Каталог упражнений
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontSize: theme.fonts.small,
            lineHeight: theme.lineHeights.small,
          }}
        >
          Поиск и фильтры по мышцам, инвентарю и уровню
        </Text>
      </View>

      <TextField
        label="Поиск по названию"
        value={query}
        onChangeText={setQuery}
        placeholder="Например, press"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        testID="catalog-search-input"
      />

      <View style={styles.filterRow}>
        <Button
          title={filtersOpen ? "Скрыть фильтры" : `Фильтры${activeFilterCount ? ` (${activeFilterCount})` : ""}`}
          variant="secondary"
          onPress={() => setFiltersOpen((open) => !open)}
          style={{ flex: 1 }}
          testID="catalog-filters-toggle"
        />
        {activeFilterCount > 0 ? (
          <Button
            title="Сбросить"
            variant="secondary"
            onPress={resetFilters}
            style={{ flex: 1 }}
            testID="catalog-filters-reset"
          />
        ) : null}
      </View>

      {filtersOpen ? (
        <Card>
          {formLoading && !formData ? <LoadingState label="Загружаем фильтры…" /> : null}
          {formError && !formData ? (
            <>
              <AlertBanner kind="error" message={formError} />
              <Button title="Повторить" variant="secondary" onPress={reloadForm} />
            </>
          ) : null}
          {formData ? (
            <>
              <FilterGroup
                title="Группа мышц"
                options={formData.muscles}
                selected={bodyPart}
                onSelect={setBodyPart}
                labelFor={muscleLabel}
                kind="muscle"
                testIDPrefix="filter-muscle"
              />
              <FilterGroup
                title="Оборудование"
                options={formData.equipment}
                selected={equipment}
                onSelect={setEquipment}
                labelFor={equipmentLabel}
                kind="equipment"
                testIDPrefix="filter-equipment"
              />
              <FilterGroup
                title="Уровень подготовки"
                options={formData.levels}
                selected={level}
                onSelect={(value) => setLevel((value as UserLevel | null) ?? null)}
                labelFor={(value) => levelLabel(value as UserLevel)}
                kind="neutral"
                testIDPrefix="filter-level"
              />
              <FilterGroup
                title="Тип упражнения"
                options={formData.types}
                selected={exerciseType}
                onSelect={setExerciseType}
                labelFor={typeLabel}
                kind="neutral"
                testIDPrefix="filter-type"
              />
              <Button title="Готово" variant="secondary" onPress={() => setFiltersOpen(false)} />
            </>
          ) : null}
        </Card>
      ) : null}

      {!loading && !error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            color: colors.textMuted,
            fontSize: theme.fonts.small,
            lineHeight: theme.lineHeights.small,
          }}
        >
          {total !== null
            ? `Найдено упражнений: ${total}${items.length > 0 ? ` · показано ${items.length}` : ""}`
            : `Показано упражнений: ${items.length}`}
        </Text>
      ) : null}

      {loading ? <LoadingState label="Загружаем упражнения…" /> : null}

      {!loading && error ? (
        <>
          <AlertBanner kind="error" message={error} />
          <Button
            title="Повторить"
            variant="secondary"
            onPress={() => setReloadKey((key) => key + 1)}
            testID="catalog-retry-button"
          />
        </>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <Card>
          <Text
            style={{
              color: colors.text,
              fontSize: theme.fonts.h3,
              lineHeight: theme.lineHeights.h3,
              fontWeight: "700",
            }}
          >
            Ничего не найдено
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: theme.fonts.body,
              lineHeight: theme.lineHeights.body,
            }}
          >
            Попробуйте изменить запрос или сбросить фильтры.
          </Text>
          <Button title="Сбросить фильтры" variant="secondary" onPress={resetFilters} />
        </Card>
      ) : null}

      {!loading && !error
        ? items.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onPress={() => setSelectedExerciseId(exercise.id)}
            />
          ))
        : null}

      {!loading && !error && items.length > 0 && (total === null || items.length < total) ? (
        <Button
          title="Показать ещё"
          variant="secondary"
          loading={loadingMore}
          loadingTitle="Загружаем…"
          onPress={loadMore}
          testID="catalog-load-more-button"
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
});
