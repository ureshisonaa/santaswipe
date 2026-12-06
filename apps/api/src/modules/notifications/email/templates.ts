import type { EmailMessage } from "./email-transport";

// Тексты писем короткие и нейтральные: без имён, текста сообщений и точного
// времени — по письму нельзя вычислить, кто кому дарит.

export function verificationEmail(to: string, origin: string, token: string): EmailMessage {
  return {
    to,
    subject: "Подтвердите почту в SantaSwipe",
    text: [
      "Здравствуйте!",
      "",
      "Чтобы получать письма о жеребьёвке и новых сообщениях, подтвердите адрес:",
      `${origin}/verify-email?token=${encodeURIComponent(token)}`,
      "",
      "Ссылка действует 24 часа. Если вы не регистрировались в SantaSwipe, просто удалите это письмо.",
    ].join("\n"),
  };
}

export function drawEmail(to: string, origin: string, group: { id: string; name: string }): EmailMessage {
  return {
    to,
    subject: `Жеребьёвка в группе «${group.name}» прошла`,
    text: [
      `В группе «${group.name}» прошла жеребьёвка.`,
      "",
      "Посмотрите, кому вы дарите подарок, и загляните в его вишлист:",
      `${origin}/groups/${group.id}/assignment`,
    ].join("\n"),
  };
}

export function reminderEmail(to: string, origin: string, group: { id: string; name: string }): EmailMessage {
  return {
    to,
    subject: `Скоро вручение подарков в «${group.name}»`,
    text: [
      `Меньше чем через сутки в группе «${group.name}» вручают подарки.`,
      "",
      "Если подарок уже куплен, отметьте это — организатор увидит общий прогресс:",
      `${origin}/groups/${group.id}/assignment`,
    ].join("\n"),
  };
}

export function digestEmail(to: string, origin: string): EmailMessage {
  return {
    to,
    subject: "Новые сообщения в SantaSwipe",
    text: ["В Тайном Санте вам написали. Ответить можно здесь:", `${origin}/chats`].join("\n"),
  };
}

export function drawFailedEmail(
  to: string,
  origin: string,
  group: { id: string; name: string },
  reason: string,
): EmailMessage {
  return {
    to,
    subject: `Жеребьёвка в «${group.name}» не прошла автоматически`,
    text: [
      `В назначенную дату жеребьёвка в группе «${group.name}» не прошла: ${reason}.`,
      "",
      "Исправьте состав или запреты и запустите жеребьёвку вручную:",
      `${origin}/groups/${group.id}`,
    ].join("\n"),
  };
}

export function inviteEmail(to: string, origin: string, groupName: string, token: string): EmailMessage {
  return {
    to,
    subject: `Вас пригласили в Тайного Санту «${groupName}»`,
    text: [
      `Организатор добавил вас в обмен подарками «${groupName}».`,
      "",
      "Вступить можно по ссылке — понадобится аккаунт SantaSwipe:",
      `${origin}/join/${encodeURIComponent(token)}`,
      "",
      "Ссылка действует 7 дней. Если вы не ждали приглашения, просто удалите это письмо.",
    ].join("\n"),
  };
}
