import { Controller, Get } from "@nestjs/common";
import type { Dictionaries } from "@santaswipe/contracts";
import { AppConfig } from "../../bootstrap/config";
import { Public } from "../../shared/auth.decorators";
import { notFound } from "../../shared/errors";
import { ProfilesService } from "./profiles.service";

@Controller("dictionaries")
export class DictionariesController {
  constructor(
    private readonly profiles: ProfilesService,
    private readonly config: AppConfig,
  ) {}

  /** Справочники городов и интересов для анкеты и открытых групп (P1a). */
  @Public()
  @Get()
  async list(): Promise<Dictionaries> {
    if (!this.config.features.groupDiscovery) throw notFound();
    return this.profiles.getDictionaries();
  }
}
