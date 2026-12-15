import type { UserLevel } from "../api/client";

/** Русские подписи к значениям API (согласовано с прототипом ЛР5 и отчётом A для B). */

const MUSCLE_LABELS: Record<string, string> = {
  Abdominals: "Пресс",
  Abductors: "Отводящие мышцы бедра",
  Adductors: "Приводящие мышцы бедра",
  Biceps: "Бицепс",
  Calves: "Икры",
  Chest: "Грудь",
  Forearms: "Предплечья",
  Glutes: "Ягодицы",
  Hamstrings: "Бицепс бедра",
  Lats: "Широчайшие",
  "Lower Back": "Поясница",
  "Middle Back": "Средняя часть спины",
  Neck: "Шея",
  Quadriceps: "Квадрицепс",
  Shoulders: "Плечи",
  Traps: "Трапеция",
  Triceps: "Трицепс",
};

const EQUIPMENT_LABELS: Record<string, string> = {
  "Body Only": "Вес тела",
  Dumbbell: "Гантели",
  Barbell: "Штанга",
  "EZ Curl Bar": "EZ-гриф",
  Cable: "Блочный тренажёр",
  Machine: "Тренажёр",
  Kettlebells: "Гири",
  Bands: "Резин. ленты",
  "Medicine Ball": "Медбол",
  "Exercise Ball": "Фитбол",
  "Foam Roll": "Массажный ролл",
  None: "Без инвентаря",
};

const LEVEL_LABELS: Record<UserLevel, string> = {
  Beginner: "Новичок",
  Intermediate: "Средний",
  Expert: "Опытный",
};

const INJURY_LABELS: Record<string, string> = {
  "Knee (Колени)": "Колени",
  "Spine (Позвоночник)": "Позвоночник",
  "Shoulder (Плечи)": "Плечи",
};

const TYPE_LABELS: Record<string, string> = {
  Cardio: "Кардио",
  "Olympic Weightlifting": "Тяжёлая атлетика",
  Plyometrics: "Плиометрика",
  Powerlifting: "Пауэрлифтинг",
  Strength: "Силовые",
  Stretching: "Растяжка",
  Strongman: "Стронгмен",
};

export function muscleLabel(value: string): string {
  return MUSCLE_LABELS[value] ?? value;
}

export function equipmentLabel(value: string): string {
  return EQUIPMENT_LABELS[value] ?? value;
}

export function levelLabel(value: UserLevel | null | undefined): string {
  return value ? LEVEL_LABELS[value] ?? value : "Не указан";
}

export function injuryLabel(value: string): string {
  return INJURY_LABELS[value] ?? value;
}

export function typeLabel(value: string): string {
  return TYPE_LABELS[value] ?? value;
}
