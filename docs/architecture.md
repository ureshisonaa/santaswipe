# Архитектура SantaSwipe

Основа — модульный монолит: один NestJS API и PostgreSQL. Worker — отдельный процесс серверного проекта, использующий общую предметную логику. Redis, брокер и микросервисы в P0 не нужны.

```mermaid
flowchart LR
  Browser[Браузер] -->|HTTPS| Caddy
  Caddy -->|/| Web[Next.js]
  Caddy -->|/api/v1| API[NestJS API]
  API --> DB[(PostgreSQL и outbox)]
  Worker --> DB
  Worker -->|HTTPS| Mail[Транзакционная почта]
```

## Стек по ТЗ

| Слой | Технологии |
| --- | --- |
| Web | Next.js App Router, React, TypeScript, Tailwind CSS |
| Формы и запросы | React Hook Form, Zod, TanStack Query, fetch |
| API | Node.js 24 LTS, NestJS, TypeScript strict |
| БД | PostgreSQL 17, TypeORM, pg; synchronize=false |
| Сессии | Argon2id, случайные серверные сессии |
| Почта | EmailTransport, Resend HTTPS на стенде, Mailpit локально |
| Проверки | Vitest, Supertest, Playwright |
| Доставка | pnpm, Docker Compose, Caddy, GitHub Actions |

Это выбор исходного ТЗ, а не результат проверки актуальных релизов. Точные совместимые версии Р3 фиксирует lockfile и образами при инициализации.

## Модули

| Модуль Р1 | Ответственность |
| --- | --- |
| identity | Регистрация, сессии, guard, удаление |
| profiles | Имя, готовый аватар, публичный DTO; анкета P1 |
| groups | Группы, членство, приглашения, вишлисты, готовность, заявки P1 |
| exchanges | Исключения, draw, назначения, статусы, раскрытие |
| gift-chat | Независимый анонимный чат и сериализация |
| notifications | Outbox, подтверждение email, дайджесты, transport |
| discovery P1 | Ленты и свайпы |
| social P1 | Взаимные контакты и обычные чаты |
| moderation P1 | Социальные блокировки и жалобы |

Внутри модуля: controller → application service → domain rules → repository. Чужие таблицы и внутренние репозитории напрямую не читаются. Общие контракты не содержат ORM и серверных секретов.

## Экспортированные порты

| Порт | Операции по ТЗ |
| --- | --- |
| UserDirectory | getActiveUser(id), getPublicProfiles(ids) |
| GroupsDirectory | listDiscoverable(filters), getCard(groupId) |
| GroupsPort | requestJoin(groupId,userId,tx), getFrozenRoster(groupId), assertMember(groupId,userId) |
| ExchangesPort | getChatAccess(handle,userId), anonymizeParticipation(userId,tx) |
| NotificationOutbox | enqueue(event,transactionManager) в текущей транзакции |
| AccountLifecyclePort | Координация удаления; точную сигнатуру фиксирует Р1 |

Identity базовый. Groups использует UserDirectory; Exchanges — GroupsPort; GiftChat — ExchangesPort. Discovery использует GroupsDirectory и GroupsPort; обратной зависимости Groups → Discovery нет. Социальная часть использует SocialSafetyPort, GiftChat его не вызывает. Notifications принимает события и не вызывает обратные бизнес-операции.

Один origin: секреты остаются на сервере, Next.js не дублирует бизнес-правила. S3 и загрузки фото добавляются только с P1 uploads. Границы и сигнатуры портов команда фиксирует к часу 4.
