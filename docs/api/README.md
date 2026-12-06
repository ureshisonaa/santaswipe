# REST API P0

Базовый путь /api/v1. Это исходный перечень маршрутов и правил из ТЗ, а не реализованный OpenAPI. Р1 утверждает Zod DTO в packages/contracts, после чего Р3 синхронизирует документацию и OpenAPI. Не реализовывать собственные несовместимые DTO на клиенте.

JSON camelCase. Пользователь берётся только из сессии. Списки items/nextCursor, default limit=20, max=50; история чата по ТЗ — 30 сообщений. Курсоры непрозрачны.

```json
{"error":{"code":"VALIDATION_ERROR","message":"Проверьте поля","fieldErrors":{},"requestId":"opaque-id"}}
```

| Метод и путь | Доступ и поведение |
| --- | --- |
| POST /auth/register, /auth/login, /auth/logout | Email/пароль; регистрация, сессия, отзыв; rate limit |
| POST /auth/email/request-verification | Запрос одноразовой ссылки с TTL 24 ч |
| POST /auth/email/verify | Подтверждение адреса без автоматического входа |
| GET /me; PATCH /me/profile; DELETE /me | Свои данные, готовый аватар, немедленный отзыв доступа и обезличивание |
| PUT /me/onboarding | Личная анкета: `{answers, completed}`; черновик или завершение с проверкой всей выбранной ветки. Ответы возвращаются только владельцу в GET /me |
| POST /groups; GET /groups | Создание организатором и список своих групп |
| GET /groups/:id; PATCH /groups/:id | Разрешённые детали; правила меняет организатор до DRAWN |
| POST /groups/:id/invites | Организатор создаёт приглашение |
| POST /groups/join-by-invite | Подтверждение вступления по токену без дубля |
| GET /groups/:id/wishlist; PUT /groups/:id/wishlist | Свой вишлист; получатель доступен дарителю через my-assignment |
| POST /groups/:id/ready | Своя отметка готовности |
| DELETE /groups/:id/members/me | Обычный выход до DRAWN |
| PUT /groups/:id/exclusions | Организатор, безопасность ограничений |
| POST /groups/:id/draw | Организатор, Idempotency-Key, тело {confirmWarnings}; drawAt не блокирует |
| POST /groups/:id/complete; POST /groups/:id/cancel | Подтверждённое завершение/отмена организатором |
| GET /groups/:id/my-assignment | Только свой получатель, вишлист, личный handle |
| GET /groups/:id/progress | Разрешённые агрегаты без пар и индивидуального времени |
| GET /gift-chats | Только свои каналы |
| GET /gift-chats/:handle/messages; POST /gift-chats/:handle/messages | Только сторона handle; DTO без скрытого автора |
| POST /gift-chats/:handle/read; POST /gift-chats/:handle/block | Чтение и независимая блокировка своей стороны |
| POST /groups/:id/gift/bought; POST /groups/:id/gift/received | Своя покупка / своё получение |
| POST /groups/:id/reveal | Только добровольно; {publishToGroup} отдельно |
| GET /groups/:id/reveals | Только опубликованные пары |
| GET /notifications; POST /notifications/:id/read | Свои уведомления |

401 — нет сессии; 403 — запрещено; 404 — отсутствует/скрыто; 409 — состояние, ёмкость, idempotency conflict или требуется подтверждение; 422 — валидация, DRAW_IMPOSSIBLE, CONSTRAINTS_REVEAL_PAIR; 429 — rate limit. Ошибки не содержат скрытых пар.

## P1 отдельно

- P1a: GET /discovery/groups; POST /swipes; POST /groups/:id/join-requests; POST /groups/:id/join-requests/:rid/decision. LIKE и заявка — одна транзакция; принятие под блокировкой capacity.
- P1b: GET /discovery/people, /matches; GET/POST /social-chats/:id/messages; POST /blocks, /reports.

## Решить до подключения клиента

ТЗ не задаёт все DTO. Р1 должен зафиксировать: тела регистрации/профиля/группы/вишлиста; ответы и статусы успеха; cookie name и CSRF handshake; DTO предупреждений draw; формат курсоров; маршрут публикации DRAFT → OPEN; передачу организатора до draw; отзыв приглашений; безопасное прекращение участия после DRAWN; подтверждение complete/cancel; точный ответ идемпотентного повтора. Не считать эти детали готовыми только из-за наличия списка маршрутов.
