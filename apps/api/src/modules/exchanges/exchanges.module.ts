import { Module } from "@nestjs/common";
import { ExchangesPort } from "../../contracts/ports";
import { GroupsModule } from "../groups/groups.module";
import { IdentityModule } from "../identity/identity.module";
import { ProfilesModule } from "../profiles/profiles.module";
import { ExchangesController } from "./exchanges.controller";
import { ExchangesService } from "./exchanges.service";

@Module({
  imports: [GroupsModule, ProfilesModule, IdentityModule],
  controllers: [ExchangesController],
  providers: [ExchangesService, { provide: ExchangesPort, useExisting: ExchangesService }],
  exports: [ExchangesPort, ExchangesService],
})
export class ExchangesModule {}
