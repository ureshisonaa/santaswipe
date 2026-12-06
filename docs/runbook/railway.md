# Публикация SantaSwipe на Railway

Исходники приложения находятся в ветке `feat/r2-frontend-import`;
Docker-конфигурация добавлена в `chore/r3-railway-deploy`.
GitHub Pages не запускает Next.js SSR, NestJS и PostgreSQL.

## Сервисы

Все сборки используют корень репозитория, без ограничения Root Directory:
API использует общий пакет `packages/contracts`.

| Сервис | Dockerfile | Команда запуска | Проверка |
| --- | --- | --- | --- |
| web | `Dockerfile` | по умолчанию | `/login` |
| api | `infra/docker/api.Dockerfile` | `node dist/main.js` | `/api/v1/health` |
| worker | `infra/docker/api.Dockerfile` | `node dist/worker.js` | без HTTP |
| Postgres | управляемый PostgreSQL Railway | по умолчанию | средствами Railway |

Для api и worker задайте `RAILWAY_DOCKERFILE_PATH=infra/docker/api.Dockerfile`.
У api задайте Pre-deploy Command `node dist/migrate.js`.
Worker запускайте после успешного первого выпуска API и миграций.
Не публикуйте API и базу в интернет: клиент проксирует `/api/*` внутри сети Railway.

## Переменные

Общие для api и worker:

- `NODE_ENV=production`
- `DATABASE_URL=${{Postgres.DATABASE_URL}}`
- `APP_ORIGIN=https://<публичный-домен-web>` — точный origin без пути.
- `SESSION_SECRET` — общий случайный секрет не короче 32 символов.
- `EMAIL_TRANSPORT=resend`, `RESEND_API_KEY` и `EMAIL_FROM` с подтверждённым доменом.
- `FEATURE_GROUP_DISCOVERY=0`, остальные незавершённые флаги выключены.

Дополнительно для api: `PORT=4000`, `TRUST_PROXY=2`, `COOKIE_SECURE=1`.
Два прокси — Railway edge и Next.js; после запуска проверьте определение IP.

Для web: `API_DEV_ORIGIN=http://api.railway.internal:4000`,
`NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY=0`. Имя сервиса API должно быть `api`.
Адрес API передаётся в сборку Next.js; после изменения web нужно пересобрать.
Секреты API не передавайте в web и не коммитьте в GitHub.

## Порядок

1. Создайте проект, Postgres, web и api; добавьте worker после первого выпуска API.
2. Подключите `ureshisonaa/santaswipe`, ветку с Docker-конфигурацией.
3. Создайте домен web, настройте переменные и команды из таблицы.
4. Дождитесь миграций и успешного состояния API, затем запустите worker и web.
5. Проверьте через домен web `/login`, `/api/v1/health`, регистрацию,
   доставку письма, подтверждение, вход и создание группы.

`EMAIL_TRANSPORT=log` подходит только для локального запуска: это не доставка
писем, и такой выпуск нельзя считать готовым к реальной регистрации.

## Локальная проверка 6 декабря 2026

Клиент Next.js и API TypeScript собраны успешно на Windows.
Прошли 67 тестов клиента и 43 теста API. Локально `/login` возвращает HTTP 200,
`/api/v1/health` возвращает `{"status":"ok"}` напрямую и через прокси клиента.
Облачная сборка Docker пока не проверена: Railway отклонил создание проекта
сообщением `Free plan resource provision limit exceeded`.
Другие проекты аккаунта не изменялись. После снятия лимита продолжите выпуск
по этому документу; текущая конфигурация ещё не означает успешный деплой.
