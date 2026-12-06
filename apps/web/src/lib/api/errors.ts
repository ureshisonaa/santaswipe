import { ApiError } from "./client";

const MESSAGES_BY_CODE: Record<string, string> = {
  NETWORK_ERROR: "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.",
  INVALID_CREDENTIALS: "Неверная почта или пароль.",
  RATE_LIMITED: "Слишком много попыток. Подождите немного и повторите.",
  VALIDATION_FAILED: "Проверьте заполненные поля.",
  INVITE_INVALID: "Приглашение не найдено или уже не действует. Попросите организатора прислать новое.",
  INVITE_EXPIRED: "Срок приглашения истёк. Попросите организатора прислать новое.",
  GROUP_FULL: "В группе больше нет мест.",
  GROUP_NOT_OPEN: "В этой группе уже прошла жеребьёвка, вступить нельзя.",
  DRAW_IMPOSSIBLE:
    "С такими запретами распределить подарки нельзя. Уберите часть запретов или пригласите ещё участников.",
  CONSTRAINTS_REVEAL_PAIR:
    "Запреты слишком жёсткие: по ним можно вычислить, кто кому дарит. Уберите часть запретов.",
  GROUP_ALREADY_DRAWN: "Жеребьёвка уже прошла.",
  DRAW_CONFIRMATION_REQUIRED: "Не все участники готовы. Подтвердите запуск.",
  NOT_ENOUGH_MEMBERS: "Для жеребьёвки нужно минимум 3 участника.",
  CHANNEL_UNAVAILABLE: "Канал недоступен.",
  CHAT_CLOSED: "Обмен завершён, новые сообщения в этом чате закрыты.",
  IDEMPOTENCY_CONFLICT: "Запрос уже отправлялся с другими данными. Обновите страницу.",
  // P1a
  QUESTIONNAIRE_INCOMPLETE: "Сначала заполните анкету: город, формат, цель и хотя бы 3 интереса.",
  JOIN_REQUEST_REJECTED: "Организатор уже отклонил заявку. Вступить можно только по новому приглашению.",
  JOIN_REQUEST_ALREADY_DECIDED: "По этой заявке уже есть решение.",
  GROUP_NOT_DISCOVERABLE: "Группа больше не принимает заявки.",
};

const MESSAGES_BY_STATUS: Record<number, string> = {
  401: "Сессия закончилась. Войдите снова.",
  403: "У вас нет доступа к этому действию.",
  404: "Ничего не нашлось. Возможно, ссылка устарела.",
  409: "Данные уже изменились. Обновите страницу.",
  422: "Проверьте заполненные поля.",
  429: "Слишком часто. Подождите немного.",
};

const FALLBACK = "Что-то пошло не так. Попробуйте ещё раз.";

/** Текст ошибки для человека. Код сервера важнее статуса. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return FALLBACK;

  const byCode = MESSAGES_BY_CODE[error.code];
  if (byCode) return byCode;

  const byStatus = MESSAGES_BY_STATUS[error.status];
  if (byStatus) return byStatus;

  return FALLBACK;
}

export function isApiError(error: unknown, code: string): boolean {
  return error instanceof ApiError && error.code === code;
}
