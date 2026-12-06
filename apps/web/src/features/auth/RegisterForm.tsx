"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Field, Input } from "@/components/Field";
import { InlineError } from "@/components/States";
import { ApiError } from "@/lib/api/client";
import { safeNextPath } from "@/lib/navigation";
import { useRegister } from "./api";
import { registerSchema, type RegisterValues } from "./schemas";

export function RegisterForm() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"), "/demo");
  const signUp = useRegister();

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    signUp.mutate(
      { name: values.name.trim(), email: values.email.trim(), password: values.password },
      {
        onSuccess: () => router.replace(`/welcome?next=${encodeURIComponent(next)}`),
        onError: (error) => {
          // Ошибки конкретных полей сервер присылает в fieldErrors.
          if (!(error instanceof ApiError)) return;
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            if (field === "name" || field === "email" || field === "password") {
              form.setError(field, { message: messages[0] });
            }
          }
        },
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Как вас зовут" error={errors.name?.message} hint="Это имя увидят участники ваших групп." required>
        {(a11y) => <Input {...a11y} autoComplete="given-name" {...form.register("name")} />}
      </Field>
      <Field label="Почта" error={errors.email?.message} required>
        {(a11y) => (
          <Input {...a11y} type="email" autoComplete="email" inputMode="email" {...form.register("email")} />
        )}
      </Field>
      <Field label="Пароль" error={errors.password?.message} hint="Минимум 8 символов." required>
        {(a11y) => <Input {...a11y} type="password" autoComplete="new-password" {...form.register("password")} />}
      </Field>

      <InlineError error={signUp.error} />

      <Button type="submit" loading={signUp.isPending}>
        Создать аккаунт
      </Button>
      <p className="text-center text-sm text-stone-700">
        Уже есть аккаунт?{" "}
        <Link className="font-semibold text-pine-800 underline" href={`/login?next=${encodeURIComponent(next)}`}>
          Войти
        </Link>
      </p>
    </form>
  );
}
