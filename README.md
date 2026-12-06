# SantaSwipe

Социальное приложение для знакомства через общие интересы и обмен подарками. Репозиторий содержит Next.js веб-клиент, NestJS API с фоновым worker и пакет общих DTO/Zod-схем. Полнота импорта и оставшиеся пробелы описаны в [отчёте ревью импорта Р2](docs/r2-import-review.md).

## Текущий комплект

- `apps/web` — Next.js клиент, экраны P0 и флаговая P1a-функциональность. См. [README веб-клиента](apps/web/README.md).
- `apps/api` — NestJS API `/api/v1`, миграции, PGlite-режим для локального запуска и отдельная точка входа worker `apps/api/src/worker.ts`. См. [README API](apps/api/README.md).
- `packages/contracts` — экспортируемые общие DTO и Zod-схемы.

В checkout пока нет корневого `package.json`, `pnpm-workspace.yaml` и общего lockfile. Устанавливайте зависимости и запускайте команды отдельно в каждом пакете, как показано ниже. Корневой `.env.example` унаследован от старой конфигурации; для приложений используйте шаблоны внутри `apps/api` и `apps/web`.

## Локальный запуск

Инструкция публикации полной версии: [Railway](docs/runbook/railway.md).

Нужны Node.js 24 и pnpm. Сначала соберите общий пакет контрактов; затем запустите API и web в отдельных терминалах. Каждая команда `cd` ниже выполняется из корня репозитория:

```bash
cd packages/contracts
pnpm install
pnpm build
```

```bash
cd apps/api
pnpm install
# Для обычного запуска скопируйте .env.example в .env и задайте значения.
# Для локального режима без установленного Postgres .env необязателен.
pnpm dev:local
```

```bash
cd apps/web
pnpm install
cp .env.example .env.local
pnpm dev
```

Веб-клиент будет на `http://localhost:3000`, локальный API — на `http://localhost:4000`. API-шаблон — `apps/api/.env.example`, веб-шаблон — `apps/web/.env.example`. Не используйте корневой `.env.example` вместо API-шаблона. `dev:local` хранит локальную базу и сгенерированный секрет в `apps/api/.data`; это режим разработки, не production.

Полные команды сборки, проверки и запуска worker приведены в README каждого приложения. Общей команды для запуска всего репозитория пока нет.

## Команда

| Роль | Участник | Ответственность |
| --- | --- | --- |
| Р1 | @ureshisonaa | Backend, worker, БД, миграции, DTO и серверные тесты |
| Р2 | @syrym162009 | Frontend, UI, клиент API и компонентные тесты |
| Р3 | @alishersailay | Workspace, зависимости, CI/CD, инфраструктура, независимые тесты, документация |

Роли предварительные; при необходимости обновите соответствие в этом файле и CODEOWNERS.

## Документы

- [Архитектура и границы модулей](docs/architecture.md)
- [Модель данных и миграции](docs/data-model.md)
- [Жизненный цикл и жеребьёвка](docs/exchanges.md)
- [Безопасность, чаты и уведомления](docs/security.md)
- [REST API и нерешённые вопросы контракта](docs/api/README.md)
- [Роли, Git и review](CONTRIBUTING.md)
- [План на 56 часов](docs/plan.md)
- [Приёмка A01–A08](docs/acceptance/README.md)
- [Запуск, выпуск и сбои](docs/runbook/README.md)
- [Архитектурное решение](docs/adr/0001-modular-monolith.md)
- [Карта требований и полный текст ТЗ](docs/requirements.md)
- [Ревью импорта архива Р2](docs/r2-import-review.md)

## Что предстоит для выпуска

Остаются настройка корневого workspace и CI/CD, production-образы и reverse proxy с HTTPS, выбор и настройка хостинга и домена, постоянная PostgreSQL-база с резервным копированием, развёрнутый стенд с URL и проверка приёмки A01–A08 на реальном окружении. См. [отчёт ревью](docs/r2-import-review.md).

Не коммитьте реальные env, токены, пароли, пользовательские данные и логи переписки. `.env.example` содержат только образцы настроек. Лицензия пока не выбрана владельцем.
