# AI Coach Mobile

Мобильный клиент AI-фитнес-ассистента на Expo + React Native + TypeScript.
На этапе ЛР4 это минимальный каркас: один экран, слой API и CI.

## Структура

| Путь | Назначение |
| ---- | ---------- |
| `App.tsx` | точка входа приложения |
| `src/api/` | клиент HTTP API |
| `src/screens/` | экраны (появятся дальше) |
| `src/components/` | переиспользуемые компоненты |
| `docs/infra.md` | инфраструктура, CI, EAS |
| `.github/workflows/ci.yml` | CI: typecheck |

## Локальный запуск

```powershell
cd "D:\Code\BSU\P4MI\Lab1\AI-Coach-mobile"
npm install
npm start
```

Переменная окружения:

```text
EXPO_PUBLIC_API_URL=http://localhost:8000
```

## Проверка типов

```powershell
npm run typecheck
```

## CI

`ci.yml` выполняет `npm ci` и `npx tsc --noEmit` на Node.js 22.

## Документация

- инфраструктура: [`docs/infra.md`](docs/infra.md);
- отчёт по ЛР4: `../AI-Coach.wiki/Лабораторная-4.md`.
