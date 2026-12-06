import { Module } from "@nestjs/common";
import { GroupsModule } from "../groups/groups.module";
import { ProfilesModule } from "../profiles/profiles.module";
import { DiscoveryController } from "./discovery.controller";
import { DiscoveryService } from "./discovery.service";

@Module({
  imports: [GroupsModule, ProfilesModule],
  controllers: [DiscoveryController],
  providers: [DiscoveryService],
  exports: [DiscoveryService],
})
export class DiscoveryModule {}
