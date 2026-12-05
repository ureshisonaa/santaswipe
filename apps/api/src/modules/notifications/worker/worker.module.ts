import { Logger, Module } from "@nestjs/common";
import { AppConfig } from "../../../bootstrap/config";
import { GiftChatModule } from "../../gift-chat/gift-chat.module";
import { GroupsModule } from "../../groups/groups.module";
import { GroupsService } from "../../groups/groups.service";
import { IdentityModule } from "../../identity/identity.module";
import { createEmailTransport, EmailTransport } from "../email/email-transport";
import { DigestProcessor } from "./digest-processor";
import { OutboxProcessor } from "./outbox-processor";

export class WorkerJobs {
  private readonly logger = new Logger("worker");

  constructor(
    private readonly groups: GroupsService,
    private readonly outbox: OutboxProcessor,
    private readonly digests: DigestProcessor,
  ) {}

  /** Один проход: завершение по giftAt, напоминания, outbox, дайджесты. */
  async tick(): Promise<void> {
    const steps: [string, () => Promise<number>][] = [
      ["completed", () => this.groups.completeDueGroups()],
      ["reminders", () => this.groups.scheduleReminders()],
      ["outbox", () => this.outbox.processBatch()],
      ["digests", () => this.digests.processDue()],
    ];
    for (const [name, step] of steps) {
      try {
        const count = await step();
        if (count > 0) this.logger.log(JSON.stringify({ step: name, count }));
      } catch (error) {
        // Сбой одного шага не останавливает остальные.
        this.logger.error(JSON.stringify({ step: name, error: error instanceof Error ? error.message : String(error) }));
      }
    }
  }
}

@Module({
  imports: [IdentityModule, GroupsModule, GiftChatModule],
  providers: [
    { provide: EmailTransport, useFactory: (config: AppConfig) => createEmailTransport(config), inject: [AppConfig] },
    OutboxProcessor,
    DigestProcessor,
    {
      provide: WorkerJobs,
      useFactory: (g: GroupsService, o: OutboxProcessor, d: DigestProcessor) => new WorkerJobs(g, o, d),
      inject: [GroupsService, OutboxProcessor, DigestProcessor],
    },
  ],
  exports: [WorkerJobs, EmailTransport],
})
export class WorkerModule {}
