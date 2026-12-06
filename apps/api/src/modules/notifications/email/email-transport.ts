import { Logger } from "@nestjs/common";
import type { AppConfig } from "../../../bootstrap/config";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

/**
 * Внешний канал уведомлений. Бизнес-правила не знают, какой провайдер стоит
 * за интерфейсом: Resend на стенде, Mailpit локально, память в тестах.
 */
export abstract class EmailTransport {
  /** idempotencyKey защищает от двойного письма при повторе того же задания. */
  abstract send(message: EmailMessage, idempotencyKey: string): Promise<void>;
}

function parseFrom(from: string): { name?: string; email: string } {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(from);
  return match ? { name: match[1] || undefined, email: match[2]! } : { email: from.trim() };
}

/** Resend HTTPS API: https://resend.com/docs/api-reference/emails/send-email */
export class ResendEmailTransport extends EmailTransport {
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {
    super();
  }

  async send(message: EmailMessage, idempotencyKey: string): Promise<void> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        "content-type": "application/json",
        "idempotency-key": idempotencyKey,
      },
      body: JSON.stringify({ from: this.from, to: [message.to], subject: message.subject, text: message.text }),
      signal: AbortSignal.timeout(10_000),
    });
    // Тело ответа в ошибку не кладём: в нём может быть адрес получателя.
    if (!response.ok) throw new Error(`Resend ответил ${response.status}`);
  }
}

/** Mailpit для локальной разработки: POST /api/v1/send. */
export class MailpitEmailTransport extends EmailTransport {
  constructor(
    private readonly baseUrl: string,
    private readonly from: string,
  ) {
    super();
  }

  async send(message: EmailMessage): Promise<void> {
    const from = parseFrom(this.from);
    const response = await fetch(new URL("/api/v1/send", this.baseUrl), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        From: { Email: from.email, Name: from.name ?? "" },
        To: [{ Email: message.to }],
        Subject: message.subject,
        Text: message.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Mailpit ответил ${response.status}`);
  }
}

/** Без провайдера: пишет в лог только тему. Адрес и текст не логируются. */
export class LogEmailTransport extends EmailTransport {
  private readonly logger = new Logger("email");

  async send(message: EmailMessage): Promise<void> {
    this.logger.log(`Письмо не отправлено (EMAIL_TRANSPORT=log): «${message.subject}»`);
  }
}

/** Для тестов: письма складываются в массив. */
export class MemoryEmailTransport extends EmailTransport {
  readonly sent: EmailMessage[] = [];

  async send(message: EmailMessage): Promise<void> {
    this.sent.push(message);
  }
}

export function createEmailTransport(config: AppConfig): EmailTransport {
  switch (config.env.EMAIL_TRANSPORT) {
    case "resend":
      return new ResendEmailTransport(config.env.RESEND_API_KEY!, config.env.EMAIL_FROM);
    case "mailpit":
      return new MailpitEmailTransport(config.env.MAILPIT_URL, config.env.EMAIL_FROM);
    default:
      return new LogEmailTransport();
  }
}
