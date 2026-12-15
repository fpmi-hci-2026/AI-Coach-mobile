# Инфраструктура AI Coach Mobile

Документ описывает сборку, проверки, CI и публикацию мобильного клиента.
Актуализировано в ЛР7 (Спринт 1): добавлены навигация, API-клиент, безопасное
хранение токена, экраны, Vitest-тесты и `expo-secure-store`.

## Состав

| Путь | Назначение |
| ---- | ---------- |
| `App.tsx` | точка входа Expo: `ThemeProvider` → `AuthProvider` → `RootNavigator` |
| `src/api/client.ts` | типизированный клиент HTTP API (без Expo/RN, тестируется в Node) |
| `src/api/index.ts` | клиент с JWT из `tokenStorage` |
| `src/auth/AuthContext.tsx` | состояние авторизации, bootstrap по JWT, login/register/logout/profile |
| `src/auth/tokenStorage.ts`, `src/storage/secureStorage.ts` | `expo-secure-store` + fallback в память |
| `src/theme/` | дизайн-токены и контекст темы (режим 55+) |
| `src/navigation/AppNavigator.tsx` | splash, auth-поток, нижняя навигация из 4 вкладок |
| `src/screens/`, `src/components/`, `src/hooks/`, `src/utils/` | экраны, UI-компоненты, хуки, валидация и подписи |
| `vitest.config.mts` | конфигурация Vitest (`environment: node`) |
| `.github/workflows/ci.yml` | CI: тесты → typecheck → SonarQube |
| `sonar-project.properties` | настройки SonarQube для project key `ai-coach-mobile` |
| `app.json` | Expo-конфиг, плагин `expo-secure-store`, iPad (`supportsTablet`) |

## Зависимости

Добавлены только необходимые пакеты:

- `expo-secure-store` `~58.0.4` (совместимо с Expo SDK 58) — безопасное
  хранение JWT (Keychain/Android Keystore);
- devDependency `vitest` — юнит-тесты чистых модулей.

Навигация реализована на состоянии React (без `@react-navigation/*` и
дополнительных нативных модулей), чтобы не усложнять Expo Go/сборку на Спринте 1.

## Локальный запуск

```powershell
cd "D:\Code\BSU\P4MI\Lab1\AI-Coach-mobile"
npm install
npm start
```

Дальше — QR-код в Expo Go или эмулятор Android/iOS. Адрес backend:

```text
EXPO_PUBLIC_API_URL=http://localhost:8000        # iOS-симулятор / web
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000         # Android-эмулятор
EXPO_PUBLIC_API_URL=http://<IP-ПК>:8000          # физическое устройство
```

Backend запускается отдельно (`AI-Coach-backend`), в его `CORS_ORIGINS` по
умолчанию включены локальные origin; для нативного приложения CORS не
ограничивает запросы, но важно, чтобы устройство/эмулятор видело хост.

## Проверки

```powershell
npm test            # Vitest: 4 файла, 24 теста
npm run typecheck   # tsc --noEmit
npx expo export --platform android --output-dir <временная-папка>  # проверка Metro-бандла
```

Что покрыто тестами (`src/**/*.test.ts`):

- `src/api/client.test.ts` — form-urlencoded login, JSON register/profile,
  Bearer-заголовок, query-параметры и `Content-Range`, ошибки 400/401/422/502,
  сетевая ошибка, утилиты;
- `src/utils/validation.test.ts` — e-mail, пароль 8–128, имя, совпадение
  паролей, форматирование ошибок, русские подписи;
- `src/storage/tokenStorage.test.ts` — `expo-secure-store` (mock), ключ токена,
  fallback в память и обработка ошибки SecureStore;
- `src/theme/tokens.test.ts` — тач-цели 44/48 px и масштабирование шрифтов 55+.

Фактические результаты на 2026-12-15: `npm test` — 24 passed;
`npm run typecheck` — без ошибок; `npx expo export --platform android`
собрал бандл без ошибок (Metro). **Не проверялось:** интерактивный запуск на
устройстве/эмуляторе (нет эмулятора/Expo Go в окружении разработки).

## CI

`ci.yml` запускается на push в `master`, `main`, `develop`, `lab*`,
`feature/**` и на pull request в `master`/`main`/`develop`.

| Job | Шаг | Команда |
| --- | --- | --- |
| `typecheck` | установка | `npm ci` (Node.js 22) |
| `typecheck` | юнит-тесты | `npm test` |
| `typecheck` | проверка типов | `npm run typecheck` |
| `sonar` | сканирование | `SonarSource/sonarqube-scan-action@v5` после `typecheck` |

### SonarQube

Для job `sonar` нужны секреты репозитория `SONAR_TOKEN` и
`SONAR_HOST_URL`. Сканирование выполняется действием
`SonarSource/sonarqube-scan-action@v5`, ожидание quality gate включено
через `sonar.qualitygate.wait=true`. Если `SONAR_TOKEN` не задан, шаг
сканирования пропускается с явным `::warning::`; quality gate в этом случае
**не считается подтверждённым**.

## Сборка приложения

Для публикации используется Expo Application Services (EAS):

```powershell
npm install -g eas-cli
eas login
eas build --platform android
```

Бесплатный тариф EAS ограничивает количество сборок в месяц и время
ожидания в очереди. В Спринте 1 нативная сборка EAS не выполнялась.
