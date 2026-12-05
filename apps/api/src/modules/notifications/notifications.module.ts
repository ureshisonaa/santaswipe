import { Module } from "@nestjs/common";
import { NotificationsCleanup } from "./notifications-cleanup";
import { NotificationsController } from "./notifications.controller";

/** Центр уведомлений. Запись событий — в глобальном OutboxModule. */
@Module({
  controllers: [NotificationsController],
  providers: [NotificationsCleanup],
  exports: [NotificationsCleanup],
})
export class NotificationsModule {}
