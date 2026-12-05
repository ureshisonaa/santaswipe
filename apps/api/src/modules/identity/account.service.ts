import { Inject, Injectable } from "@nestjs/common";
import { ACCOUNT_DELETION_PARTICIPANTS, type AccountDeletionParticipant } from "../../contracts/ports";
import { Database } from "../../shared/db";

/**
 * Удаление аккаунта (SS13). Одна транзакция: доступ отзывается сразу,
 * каждый модуль удаляет или обезличивает свои данные. Обмен удаление не
 * блокирует и пары скрытно не пересобирает.
 */
@Injectable()
export class AccountService {
  constructor(
    private readonly db: Database,
    @Inject(ACCOUNT_DELETION_PARTICIPANTS) private readonly participants: AccountDeletionParticipant[],
  ) {}

  async deleteAccount(userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      for (const participant of this.participants) await participant.onAccountDeleted(tx, userId);
    });
  }
}
