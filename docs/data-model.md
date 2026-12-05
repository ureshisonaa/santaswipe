# Данные и миграции

Все ключи UUID; даты timestamptz в UTC; timezone хранит IANA-имя. Деньги — положительное целое budgetMinor, KZT/RUB/USD без конвертации. Ниже логическая модель из ТЗ, а не готовая миграция. Р1 уточняет nullable, CHECK, каскады и DTO до реализации.

| Таблицы | Поля и ограничения |
| --- | --- |
| users | email UNIQUE после нормализации, passwordHash, emailVerifiedAt, status |
| sessions | tokenHash UNIQUE, userId FK, expiresAt, revokedAt |
| profiles | userId PK/FK, name, avatarPreset; поля анкеты/видимости P1 |
| interests, profile_interests P1 | UNIQUE(userId,interestId) |
| groups | organizerId, budgetMinor, currency, drawAt, giftAt, timezone, state, completedAt, completedBy, needsAttention, visibility, capacity |
| group_members | UNIQUE(groupId,userId), readyAt |
| group_invites | tokenHash, expiresAt, revokedAt |
| join_requests P1 | UNIQUE(groupId,userId), status, decidedBy |
| wishlists | UNIQUE(groupId,userId), avoidText, sizes |
| wishlist_items | wishlistId, title, comment, url |
| exclusions | UNIQUE(groupId,giverId,recipientId) |
| assignments | groupId, giverId, recipientId, boughtAt, receivedAt, revealedToRecipientAt, publishedAt |
| gift_threads | assignmentId UNIQUE, разные случайные handles сторон, blockedBySide, readCursorBySide |
| gift_messages | threadId, внутренний автор, clientMessageId, body, createdAt |
| outbox | eventType, aggregateId, payload, status, attempts, nextAttemptAt, leaseUntil |
| notifications | userId, readAt, createdAt; без личности анонимного автора |
| idempotency | UNIQUE(actorId,route,key), requestHash, response |
| email verification, digest state | Одноразовый хеш токена, TTL; дедупликация напоминаний и окон дайджестов; имена таблиц уточнить |
| swipes P1 | Ровно одна цель user/group; UNIQUE(actorId,targetUserId), UNIQUE(actorId,targetGroupId) |
| matches, social_messages P1 | UNIQUE(userLowId,userHighId), CHECK low < high; matchId, authorId, clientMessageId, body |
| blocks, reports P1 | UNIQUE(blockerId,blockedId), CHECK разные; reporterId,targetType,targetId,reason,status,evidenceRef |

Для assignments обязательны UNIQUE(groupId,giverId), UNIQUE(groupId,recipientId), CHECK giverId <> recipientId и составные FK на членство. clientMessageId уникален для автора и чата. Внешние ключи не должны делать обезличивание невозможным: стратегию удаления Р1 фиксирует отдельной миграцией и тестом.

## Индексы и транзакции

- Сообщения: (threadId,createdAt,id) и (matchId,createdAt,id).
- Группы: (state,visibility,city); заявки: (groupId,status).
- Outbox: (status,nextAttemptAt); notifications: (userId,createdAt).
- P1: связи интересов и блокировок для ленты.

Draw, вступление, выход и изменение исключений берут одну блокировку группы FOR UPDATE. Полный набор назначений, handles, outbox и DRAWN фиксируются атомарно. Принятие заявки блокирует проверку capacity. Взаимные лайки создают один match под уникальным ограничением.

## Миграции

Сущности и миграции лежат внутри серверных модулей. Общий runner Р1 собирает и запускает их последовательно; Р3 подключает готовую команду в CI/CD. Междоменные FK добавляются после базовых таблиц. Advisory lock исключает одновременные runners. TypeORM synchronize=false во всех средах. Применённые на общей БД миграции не менять.
