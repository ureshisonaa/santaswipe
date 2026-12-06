import { Body, Controller, Delete, Get, HttpCode, Patch, Put, Res } from "@nestjs/common";
import { questionnaireSchema, updateProfileSchema, saveOnboardingSchema, type Me } from "@santaswipe/contracts";
import type { Response } from "express";
import { AppConfig } from "../../bootstrap/config";
import { CurrentUser } from "../../shared/auth.decorators";
import { SESSION_COOKIE } from "../../shared/http.middleware";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";
import { ProfilesService } from "../profiles/profiles.service";
import { AccountService } from "./account.service";
import { IdentityService } from "./identity.service";

const QUESTIONNAIRE_KEYS = ["bio", "cityId", "format", "goals", "interestIds"] as const;

@Controller("me")
export class AccountController {
  constructor(
    private readonly identity: IdentityService,
    private readonly profiles: ProfilesService,
    private readonly account: AccountService,
    private readonly config: AppConfig,
  ) {}

  private async me(userId: string): Promise<Me> {
    const [account, profile, onboarding] = await Promise.all([this.identity.getAccount(userId), this.profiles.getPublicProfile(userId), this.profiles.getOnboarding(userId)]);
    const me: Me = { ...account, profile, onboarding };
    if (this.config.features.groupDiscovery) me.questionnaire = await this.profiles.getQuestionnaire(userId);
    return me;
  }

  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.me(user.id);
  }

  @Put("onboarding")
  async saveOnboarding(@CurrentUser() user: AuthUser, @Body() body: unknown): Promise<Me> {
    const input = parse(saveOnboardingSchema, body);
    await this.profiles.saveOnboarding(user.id, input.answers, input.completed);
    return this.me(user.id);
  }

  /**
   * Имя и аватар; при включённом P1a — и короткая анкета. Анкета
   * сохраняется только целиком: город, формат, цели и 3–10 интересов.
   */
  @Patch("profile")
  async update(@CurrentUser() user: AuthUser, @Body() body: unknown): Promise<Me> {
    const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
    const questionnaireKeys = this.config.features.groupDiscovery ? QUESTIONNAIRE_KEYS.filter((k) => k in raw) : [];
    const profilePart = Object.fromEntries(Object.entries(raw).filter(([k]) => !(questionnaireKeys as string[]).includes(k)));

    const profile = parse(updateProfileSchema, profilePart);
    if (profile.name !== undefined || profile.avatarPreset !== undefined) {
      await this.profiles.updateProfile(user.id, profile);
    }
    if (questionnaireKeys.length) {
      const q = parse(questionnaireSchema, Object.fromEntries(questionnaireKeys.map((k) => [k, raw[k]])));
      await this.profiles.saveQuestionnaire(user.id, q);
    }
    return this.me(user.id);
  }

  @Delete()
  @HttpCode(204)
  async remove(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    await this.account.deleteAccount(user.id);
    res.clearCookie(SESSION_COOKIE, { path: "/" });
  }
}
