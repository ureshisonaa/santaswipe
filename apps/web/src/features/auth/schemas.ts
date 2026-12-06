import { z } from "zod";

const email = z.email("Похоже, в адресе опечатка");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Введите пароль"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Имя — от 2 символов").max(40, "Имя — не длиннее 40 символов"),
  email,
  password: z
    .string()
    .min(8, "Пароль — минимум 8 символов")
    .max(128, "Пароль — не длиннее 128 символов"),
});
export type RegisterValues = z.infer<typeof registerSchema>;
