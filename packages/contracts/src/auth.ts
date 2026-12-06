import { z } from "zod";
import { AVATAR_PRESET_IDS, type PublicProfile } from "./common";
import type { OnboardingState } from "./onboarding";
import type { Questionnaire } from "./discovery";

export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

const email = z.string().trim().toLowerCase().pipe(z.email("Неверный адрес почты").max(EMAIL_MAX));
const name = z.string().trim().min(2, "Имя — от 2 до 40 символов").max(40, "Имя — от 2 до 40 символов");

export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(PASSWORD_MIN, `Пароль — от ${PASSWORD_MIN} символов`)
    .max(PASSWORD_MAX, `Пароль — до ${PASSWORD_MAX} символов`),
  name,
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const verifyEmailSchema = z.object({ token: z.string().min(16).max(200) });

export const updateProfileSchema = z
  .object({
    name: name.optional(),
    avatarPreset: z.enum(AVATAR_PRESET_IDS).optional(),
  })
  .strict();

export interface Me {
  id: string;
  email: string;
  emailVerified: boolean;
  profile: PublicProfile;
  onboarding: OnboardingState;
  /** P1a: появляется, только когда включён FEATURE_GROUP_DISCOVERY. */
  questionnaire?: Questionnaire;
}
