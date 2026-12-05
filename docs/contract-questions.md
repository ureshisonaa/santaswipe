# Вопросы к контракту API (Р2 → Р1)

Клиент написан по разделу 12 ТЗ v1.2. Ниже места, где ТЗ не задаёт форму запроса
или ответа, и клиенту пришлось выбрать её самому. Все типы собраны в
`apps/web/src/lib/api/contract.ts`; когда появится `packages/contracts`, этот файл
заменяется реэкспортом, а расхождения всплывут на `pnpm typecheck`.

Если ответ Р1 отличается — правится только `contract.ts` и соответствующий
`features/*/api.ts`, экраны трогать не нужно.

## Сессия и CSRF

1. **Как клиент получает CSRF-токен?** Сейчас: читает cookie `csrf_token`
   (не HttpOnly) и шлёт её значение в заголовке `x-csrf-token` на всех запросах,
   кроме GET. Имя cookie настраивается через `NEXT_PUBLIC_CSRF_COOKIE`.
2. **Открывает ли `POST /auth/register` сессию?** Клиент после регистрации
   проверяет `GET /me`, и если там 401 — сам вызывает `/auth/login`.
   Если регистрация ставит cookie, лишнего входа не будет.
3. **Код ошибки неверного пароля** — ожидается `INVALID_CREDENTIALS`
   (401 или 422, клиенту всё равно).

## Профиль

4. `GET /me` → `{ id, email, emailVerified, profile: { name, avatarPreset } }`.
5. `PATCH /me/profile` принимает `{ name?, avatarPreset? }` и возвращает
   тот же объект, что `GET /me` (если вернёт 204 — клиент перечитает `/me`).
6. Список готовых аватаров: `star, tree, snowflake, gift, bell, moon, ornament,
   mitten`. Нужно, чтобы сервер принимал ровно эти значения.
7. `DELETE /me` — без тела. Если нужен пароль для подтверждения, скажите.

## Группы

8. `GET /groups` → `Page<GroupSummary>`; поля — см. `GroupSummary`.
9. `GET /groups/:id` для участника. `members[].isReady` приходит **только
   организатору**; `me: { isReady, hasWishlistItems }` — про себя.
10. Создаётся ли закрытая группа сразу в `OPEN`? Клиент рассчитывает на это:
    кнопки публикации из `DRAFT` нет.
11. `POST /groups/:id/invites` → `{ token, code, expiresAt }`. Ссылка
    собирается на клиенте как `/join/{token}`.
12. `POST /groups/join-by-invite` принимает `{ token }` **или** `{ code }`
    и возвращает `{ groupId }`. Повторное вступление тем же человеком
    должно вернуть тот же `groupId`, а не ошибку.
13. Нужен `GET /groups/:id/exclusions` → `{ items: Exclusion[] }` для
    организатора — в таблице маршрутов его нет, а без него экран запретов не
    покажет уже сохранённые. `PUT` принимает `{ items }`.
14. `POST /groups/:id/ready` → `{ ready: boolean }`.
15. `POST /groups/:id/draw` → тело `{ confirmWarnings }`, заголовок
    `Idempotency-Key`. Если есть неготовые — `409 DRAW_CONFIRMATION_REQUIRED`,
    и **текст `message` клиент показывает человеку** (например, «2 участника не
    отметили готовность, у 1 пустой вишлист»). Поэтому `message` по-русски.
16. `POST /groups/:id/complete` → `{ confirm: true }`;
    `POST /groups/:id/cancel` → `{ reason }`. В `GroupDetails` нужно поле
    `cancelReason`.

## Назначение и раскрытие

17. `GET /groups/:id/my-assignment`:
    ```
    { outgoing: { recipient, wishlist, chatHandle, boughtAt, revealedAt, publishedAt },
      incoming: { chatHandle, receivedAt, santa: PublicProfile | null } }
    ```
    Входящая часть нужна, чтобы получатель мог отметить «получен» и открыть
    чат с Сантой. `santa` заполняется только после добровольного раскрытия.
18. `POST /groups/:id/reveal` → `{ publishToGroup }`;
    `GET /groups/:id/reveals` → `Page<{ giver, recipient }>`.

## Анонимные чаты

19. `GET /gift-chats` → `Page<GiftChatSummary>`; `recipientName` заполнен
    только в исходящем чате. Клиент во входящем его всё равно не показывает,
    но лучше не отправлять вовсе.
20. `GET /gift-chats/:handle/messages?cursor=&limit=30` — страницы **от новых к
    старым**, `nextCursor` ведёт к более старым. Сообщение:
    `{ id, clientMessageId, body, createdAt, mine }` — без автора.
21. `POST /gift-chats/:handle/read` → `{ lastMessageId }`.
22. Коды ошибок, которые клиент различает: `CHANNEL_UNAVAILABLE`,
    `CHAT_CLOSED`, `RATE_LIMITED` (429).

## Уведомления

23. `GET /notifications` → `Page<{ id, type, title, body, link, createdAt, readAt }>`.
    `link` — путь внутри сайта (`/groups/…`), внешние ссылки клиент игнорирует.

## P1a: анкета, открытые группы, заявки

Используется только при `NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY=1`. Типы — в конце
`contract.ts`.

24. **Справочники городов и интересов.** В разделе 12 маршрута нет. Клиент
    ждёт `GET /dictionaries` → `{ cities: [{ id, name }], interests: [{ id, name }] }`.
25. **Анкета в `GET /me`.** Ожидается поле
    `questionnaire: { bio, cityId, format, goals, interestIds } | undefined`.
    `format`: `ONLINE | OFFLINE | BOTH`; `goals`: массив из
    `FRIENDS | LEISURE | PROJECTS`.
26. **Сохранение анкеты** — тот же `PATCH /me/profile` с этими полями;
    ответ — как у `GET /me`. Клиент отправляет только полную анкету (город,
    формат, ≥1 цель, 3–10 интересов). Если сервер хранит черновики — клиент
    их покажет, но сам черновик не сохраняет.
27. **Поля открытой группы** в `POST /groups` и `PATCH /groups/:id`:
    `{ visibility: "PRIVATE" | "OPEN", cityId, format, interestIds, capacity }`.
    `capacity` — 3–12, включая организатора. Клиент отправляет `visibility`
    только при включённом флаге. Те же поля нужны в `GroupDetails`.
28. `GET /discovery/groups?cityId=&format=&cursor=&limit=20` →
    `Page<DiscoverableGroup>`. В карточке нужен `sharedInterestIds` — какие
    интересы группы совпали с анкетой (клиент показывает их первыми).
    Без заполненной анкеты — `QUESTIONNAIRE_INCOMPLETE`.
29. `POST /swipes` → тело `{ targetGroupId, decision: "LIKE" | "SKIP" }`,
    ответ `{ decision, joinRequest: { id, status } | null }`.
30. **Список заявок для организатора.** В разделе 12 есть только решение по
    заявке. Клиент ждёт `GET /groups/:id/join-requests?status=PENDING` →
    `Page<{ id, status, createdAt, applicant: { name, avatarPreset, interests } }>`.
31. `POST /groups/:id/join-requests/:rid/decision` → `{ decision: "ACCEPT" | "REJECT" }`.
    Коды, которые клиент различает: `GROUP_FULL`, `GROUP_NOT_OPEN`,
    `JOIN_REQUEST_ALREADY_DECIDED`, `JOIN_REQUEST_REJECTED`, `GROUP_NOT_DISCOVERABLE`.

## Решение Р1: прекращение участия после жеребьёвки

32. **Новый маршрут** `POST /groups/:id/withdraw` с телом `{ confirm: true }` → `204`.
    Доступен участнику, кроме организатора, только в состоянии `DRAWN`.
    Перед вызовом клиент показывает предупреждение: пары не переподбираются,
    подарок для участника может не дойти, вернуться в группу нельзя.
    - `DELETE /groups/:id/members/me` после жеребьёвки по-прежнему отвечает
      `GROUP_ALREADY_DRAWN`. Именно в этом случае клиент предлагает `withdraw`.
    - Ошибки: `422` без `confirm: true`; `ORGANIZER_CANNOT_LEAVE` для
      организатора (ему нужно завершить или отменить обмен); `GROUP_NOT_DRAWN`
      до жеребьёвки или после завершения.
    - После выхода группа, назначение и чаты отвечают ушедшему `404`, а группа
      пропадает из `GET /groups`.
    - У организатора `needsAttention = true`, участник пропадает из `members`,
      `memberCount` уменьшается.
    - В текущем `GroupScreen` предупреждение говорит «участник удалил
      аккаунт». Теперь причин две, так что нужен нейтральный текст, например
      «Один из участников выбыл из обмена».
    - Новые типы уведомлений: `MEMBER_WITHDREW` для организатора,
      `RECIPIENT_WITHDREW` для дарителя ушедшего. Получатель ушедшего
      уведомления не получает: по составу группы он вычислил бы своего Санту.
      Его чат с Сантой отвечает `CHANNEL_UNAVAILABLE`.
