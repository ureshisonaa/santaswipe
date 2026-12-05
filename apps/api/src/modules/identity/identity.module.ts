import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { UserDirectory } from "../../contracts/ports";
import { ProfilesModule } from "../profiles/profiles.module";
import { AuthController } from "./auth.controller";
import { IdentityService } from "./identity.service";
import { SessionGuard } from "./session.guard";

@Module({
  imports: [ProfilesModule],
  controllers: [AuthController],
  providers: [
    IdentityService,
    { provide: UserDirectory, useExisting: IdentityService },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
  exports: [IdentityService, UserDirectory],
})
export class IdentityModule {}
