import { Module } from "@nestjs/common";
import { ProfileDirectory } from "../../contracts/ports";
import { DictionariesController } from "./dictionaries.controller";
import { ProfilesService } from "./profiles.service";

@Module({
  controllers: [DictionariesController],
  providers: [ProfilesService, { provide: ProfileDirectory, useExisting: ProfilesService }],
  exports: [ProfilesService, ProfileDirectory],
})
export class ProfilesModule {}
