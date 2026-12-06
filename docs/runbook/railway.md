# SantaSwipe на Railway

Сайт: https://santaswipe-production.up.railway.app

Проект: `44141346-686f-43fa-ac4a-2093c58f4468`, окружение `production`.
Ветка выпуска: `chore/r3-railway-deploy`, основана на `feat/r2-frontend-import`.
Секреты и данные пользователей хранятся только на Railway.

## Сервисы бесплатного тарифа

Все сборки используют корень репозитория: API зависит от `packages/contracts`.
Лимит тарифа — три сервиса, поэтому API и worker работают в одном контейнере.

| Сервис | Dockerfile | Запуск | Проверка |
| --- | --- | --- | --- |
| santaswipe | `Dockerfile` | Next.js, порт Railway `8080` | `/login` |
| api | `infra/docker/api.Dockerfile` | `node start-api.mjs` | `/api/v1/health` |
| Postgres | управляемый образ Railway | PostgreSQL | средствами Railway |

У API заданы Dockerfile Path `infra/docker/api.Dockerfile`, Pre-deploy Command
`node dist/migrate.js` и Healthcheck Path `/api/v1/health` (120 секунд).
`RAILWAY_DOCKERFILE_PATH` у API также указывает на этот Dockerfile.
Корневой `railway.toml` не фиксирует путь Dockerfile для всех сервисов.

`start-api.mjs` запускает API и worker отдельными процессами. При завершении
любого из них останавливает второй и завершает контейнер с ошибкой, чтобы
Railway перезапустил весь комплект. При SIGTERM передаёт сигнал обоим процессам.
Миграции выполняются до их запуска и защищены advisory lock.

API не имеет публичного домена; Next.js проксирует `/api/*` по внутренней сети.
Публичный домен клиента направлен на порт **8080**, соответствующий `PORT`
Railway. Порт 3000 нужен только для локальной разработки.

## Переменные API

- `NODE_ENV=production`, `PORT=4000`
- `DATABASE_URL=${{Postgres.DATABASE_URL}}`
- `APP_ORIGIN=https://santaswipe-production.up.railway.app`
- `SESSION_SECRET` — случайный секрет, задан через stdin и не сохранён в Git.
- `COOKIE_SECURE=1`, `TRUST_PROXY=2`
- `EMAIL_TRANSPORT=log` — по выбору владельца письма пока не отправляются.
- `FEATURE_GROUP_DISCOVERY=0`, остальные незавершённые флаги выключены.

Для включения доставки задайте `EMAIL_TRANSPORT=resend`, `RESEND_API_KEY`
и `EMAIL_FROM` с подтверждённым доменом. Режим `log` не доставляет письма
и не раскрывает их содержимое в логах; подтверждение почты без провайдера недоступно.

Клиент собирается с `API_DEV_ORIGIN=http://api.railway.internal:4000`
и `NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY=0`. После изменения адреса API
клиент нужно пересобрать. Не передавайте секреты API в клиент.

## Ограничения

Бесплатный тариф требует `sleepApplication=true`: после простоя возможен
холодный запуск. Фоновые задачи также приостанавливаются вместе с API;
строгое выполнение напоминаний по времени требует постоянно работающего сервиса.
CLI предупреждает, что legacy `railway.toml` поддерживается до 1 января 2027:
до этой даты конфигурацию следует перенести в Railway IaC.

## Проверка 6 декабря 2026

Сборки web и API прошли; 67 тестов клиента и 43 теста API успешны.
В облаке применены 10 миграций, API и worker запущены.
По публичному HTTPS проверены `/login` (200) и `/api/v1/health` (200).
Проверены регистрация, профиль, список групп, выход, повторный вход,
удаление тестового аккаунта и отзыв доступа. Cookies сессии имеют
Secure, HttpOnly и SameSite=Lax. Тестовый аккаунт удалён.

Старый проект `zhanagasyr-ep` удаляется по явной команде владельца:
Railway принял запрос 6 декабря, окончательное удаление назначено на
8 декабря 2026 в 11:18 по Asia/Qyzylorda. Новый проект SantaSwipe сохранён.
