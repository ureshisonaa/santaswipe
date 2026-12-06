import { Global, Module } from "@nestjs/common";
import { NotificationOutbox } from "../../contracts/ports";
import { OutboxService } from "./outbox.service";

/**
 * Запись событий и уведомлений. Глобальный и без зависимостей: им пользуются
 * все модули, а сам он никого не вызывает (раздел 10 ТЗ).
 */
@Global()
@Module({
  providers: [{ provide: NotificationOutbox, useClass: OutboxService }],
  exports: [NotificationOutbox],
})
export class OutboxModule {}
