# Инфраструктура AI Coach Mobile

Документ описывает сборку, проверку типов и CI мобильного клиента.
Относится к заданию 6 лабораторной работы №4.

## Состав

| Путь | Назначение |
| ---- | ---------- |
| `App.tsx` | точка входа Expo |
| `src/api/client.ts` | клиент HTTP API |
| `.github/workflows/ci.yml` | CI: typecheck, SonarQube |
| `sonar-project.properties` | настройки SonarQube для project key `ai-coach-mobile` |

## Локальный запуск

```powershell
cd "D:\Code\BSU\P4MI\Lab1\AI-Coach-mobile"
npm install
npm start
```

Дальше — QR-код в Expo Go или эмулятор Android/iOS.

## CI

`ci.yml` запускается на push в `main`, `develop`, `lab*`, `feature/**`
и на pull request в `main`/`develop`.

| Job | Шаг | Команда |
| --- | --- | ------- |
| `typecheck` | установка | `npm ci` |
| `typecheck` | проверка типов | `npm run typecheck` |
| `sonar` | сканирование | `SonarSource/sonarqube-scan-action@v5` после `typecheck` |

### SonarQube

Для job `sonar` нужны секреты репозитория `SONAR_TOKEN` и
`SONAR_HOST_URL`. Сканирование выполняется действием
`SonarSource/sonarqube-scan-action@v5`, ожидание quality gate включено
через `sonar.qualitygate.wait=true`. Ожидаемое состояние после создания
репозитория и добавления секретов — `SonarQube: Passed`.

## Сборка приложения

Для публикации используется Expo Application Services (EAS):

```powershell
npm install -g eas-cli
eas login
eas build --platform android
```

Бесплатный тариф EAS ограничивает количество сборок в месяц и время
ожидания в очереди.

Пошаговое развертывание на бесплатных платформах описано в разделе
«Сборка приложения» настоящего документа.
