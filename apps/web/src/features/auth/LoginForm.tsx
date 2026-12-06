"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Field, Input } from "@/components/Field";
import { InlineError } from "@/components/States";
import { safeNextPath } from "@/lib/navigation";
import { useLogin } from "./api";
import { loginSchema, type LoginValues } from "./schemas";

export function LoginForm() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"), "/demo");
  const login = useLogin();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(
      { email: values.email.trim(), password: values.password },
      { onSuccess: () => router.replace(next) },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Почта" error={errors.email?.message} required>
        {(a11y) => (
          <Input {...a11y} type="email" autoComplete="email" inputMode="email" {...form.register("email")} />
        )}
      </Field>
      <Field label="Пароль" error={errors.password?.message} required>
        {(a11y) => (
          <Input {...a11y} type="password" autoComplete="current-password" {...form.register("password")} />
        )}
      </Field>

      <InlineError error={login.error} />

      <Button type="submit" loading={login.isPending}>
        Войти
      </Button>
      <p className="text-center text-sm text-stone-700">
        Нет аккаунта?{" "}
        <Link className="font-semibold text-pine-800 underline" href={`/register?next=${encodeURIComponent(next)}`}>
          Зарегистрироваться
        </Link>
      </p>
    </form>
  );
}
