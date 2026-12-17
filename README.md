# AI Coach Mobile

Мобильный клиент AI-фитнес-ассистента на Expo + React Native + TypeScript.
Состояние ЛР7: навигация, API-клиент по замороженному контракту,
безопасное хранение JWT, вход/регистрация с валидацией, каталог упражнений
с поиском/фильтрами/пагинацией/карточкой, профиль (уровень/инвентарь/ограничения),
каркас генератора и истории, дизайн-токены и режим крупного шрифта 55+.

## Структура

| Путь | Назначение |
| ---- | ---------- |
| `App.tsx` | точка входа: `ThemeProvider` → `AuthProvider` → `RootNavigator` |
| `src/api/client.ts` | типизированный HTTP-клиент по `openapi.yaml` (auth, profile, form-data, exercises) |
| `src/api/index.ts` | единый клиент с JWT из безопасного хранилища |
| `src/auth/AuthContext.tsx` | восстановление сессии (`GET /api/users/me`), вход, регистрация, выход, обновление профиля, обработка 401 |
| `src/auth/tokenStorage.ts` | обёртка над `expo-secure-store` (JWT не хранится в открытом виде) |
| `src/storage/secureStorage.ts` | Keychain/Android Keystore через `expo-secure-store` + fallback в память |
| `src/theme/tokens.ts` | дизайн-токены Style Guide ЛР5 (цвета, контраст, 8pt, тач-цели ≥ 44/48 px) |
| `src/theme/ThemeContext.tsx` | контекст темы и переключатель крупного шрифта 55+ |
| `src/navigation/AppNavigator.tsx` | splash → вход/регистрация → нижние вкладки (Генератор, Каталог, История, Профиль) |
| `src/screens/` | `LoginScreen`, `RegisterScreen`, `CatalogScreen`, `ExerciseDetailsScreen`, `GeneratorScreen`, `HistoryScreen`, `ProfileScreen` |
| `src/components/` | `ExerciseCard` и UI-примитивы (`Button`, `TextField`, `Chip`, `Card`, `AlertBanner`, `Screen`, `LoadingState`) |
| `src/hooks/useFormData.ts` | загрузка `/api/workouts/form-data` с состояниями loading/error/reload |
| `src/utils/validation.ts` | валидация e-mail/пароля/имени/формы и форматирование ошибок API |
| `src/utils/labels.ts` | русские подписи мышц, инвентаря, уровней, ограничений и типов |
| `*.test.ts` | Vitest: API-клиент, валидация, хранилище токена, дизайн-токены |
| `docs/infra.md` | инфраструктура, CI, EAS |
| `.github/workflows/ci.yml` | CI: тесты → typecheck → SonarQube (при секретах) |

## Локальный запуск

```powershell
cd "D:\Code\BSU\P4MI\Lab1\AI-Coach-mobile"
npm install
npm start
```

Backend должен быть запущен (см. `../AI-Coach-backend/README.md`).
Переменная окружения (можно скопировать `.env.example` в `.env`):

```text
EXPO_PUBLIC_API_URL=http://localhost:8000
```

- iOS-симулятор: `http://localhost:8000`;
- Android-эмулятор: `http://10.0.2.2:8000`;
- физическое устройство: `http://<IP-компьютера-в-локальной-сети>:8000`
  (backend слушает `0.0.0.0`, телефон и компьютер в одной сети).

## Что реализовано в ЛР7

- **API-клиент** (`src/api/client.ts`): `POST /api/users/register`,
  `POST /api/users/login` (`application/x-www-form-urlencoded`),
  `GET /api/users/me`, `PUT /api/users/me/profile`,
  `POST /api/users/password-reset`, `POST /api/users/password-reset/confirm`,
  `GET /api/workouts/form-data`, `GET /api/exercises`, `GET /api/exercises/{id}`.
  Bearer-токен подставляется в защищённые запросы; ошибки FastAPI
  (`detail` строкой или массивом 422) и сетевые ошибки преобразуются в
  `ApiError` с понятным текстом; 401 при восстановлении сессии/обновлении
  профиля сбрасывает токен и возвращает на экран входа.
- **Хранение токена:** `expo-secure-store` (Keychain на iOS, Keystore на Android),
  ключ `ai-coach.access_token`; при недоступности нативного модуля используется
  память процесса (web/эмуляция), приложение не падает.
- **Экраны входа/регистрации:** валидация e-mail, пароля (8–128), имени и
  подтверждения пароля; состояния загрузки, ошибки сервера (400/401/422/429/сеть),
  показ/скрытие пароля; запрос восстановления пароля из формы входа (в local/dev
  токен сбрасывается в лог backend, в HTTP-ответ не возвращается).
- **Каталог:** поиск по названию с задержкой 300 мс, фильтры
  `body_part/equipment/level/type` из `form-data`, пагинация «Показать ещё»
  (по 10, общее число из `Content-Range`), состояния загрузки/ошибки/пустого
  списка, карточка упражнения (`GET /api/exercises/{id}`) с параметрами
  безопасности из `features`.
- **Профиль:** уровень, инвентарь и ограничения из справочников, сохранение
  в `PUT /api/users/me/profile`, сообщения об успехе/ошибке, выход из аккаунта,
  переключатель крупного шрифта 55+ (сохраняется в SecureStore).
- **Генератор/История:** каркасы по прототипу. Генератор использует реальный
  `/api/workouts/form-data` для выбора целевых мышц (до 8), показывает параметры
  профиля и честно сообщает, что генерация плана будет подключена на следующем этапе;
  история — честная заглушка до появления сохранения тренировок.
- **Дизайн/доступность:** палитра Style Guide ЛР5 (primary `#2563EB` — 5,17:1
  с белым, success `#15803D` — 5,02:1, danger `#DC2626` — 4,83:1), тач-цели
  ≥ 44 px (48 px в режиме 55+), семантические `accessibilityRole`,
  `accessibilityState`, `accessibilityLiveRegion`, подписи полей и ошибок,
  масштабирование шрифтов 1,16× в режиме 55+.

## Проверки

```powershell
npm test            # Vitest, 4 файла / 24 теста
npm run typecheck   # tsc --noEmit
```

По состоянию на ЛР7: `npm test` — **24 passed**, `npm run typecheck` — **0 ошибок**.
Проверено также создание production-бандла `npx expo export --platform android`
(см. `docs/infra.md`, раздел «Проверки»).

**Что не проверялось:** запуск на реальном устройстве/эмуляторе iOS/Android
(в окружении разработки нет эмулятора/Expo Go) — это нужно сделать вручную
по шагам выше; CI выполняет тесты и typecheck, но не нативную сборку EAS.

## CI

`ci.yml` запускается на push в `master`, `main`, `develop`, `lab*`,
`feature/**` и на pull request: `npm ci` → `npm test` → `npm run typecheck`;
job `sonar` зависит от `typecheck` и сканирует SonarQube только при заданных
секретах `SONAR_TOKEN`/`SONAR_HOST_URL` (без них выводит warning и пропускает
сканирование — quality gate не считается подтверждённым).

## Документация

- инфраструктура: [`docs/infra.md`](docs/infra.md);
- отчёт по ЛР4: `../AI-Coach.wiki/Лабораторная-4.md`;
- Style Guide и макеты ЛР5: `../AI-Coach.wiki/Руководство по стилям Style Guide (ЛР5).md`,
  `../AI-Coach.wiki/lr5/prototype-mobile.html`.
