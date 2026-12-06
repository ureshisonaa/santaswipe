"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Card, PageTitle } from "@/components/Card";
import { Field, Input, Textarea } from "@/components/Field";
import { ErrorState, InlineError, Loading } from "@/components/States";
import { useGroup, useSaveWishlist, useWishlist } from "@/features/groups/api";
import type { Wishlist } from "@/lib/api/contract";
import { MAX_WISHLIST_ITEMS, toWishlist, wishlistSchema, type WishlistValues } from "./schema";

export function WishlistScreen({ groupId }: { groupId: string }) {
  const wishlist = useWishlist(groupId);
  const group = useGroup(groupId);

  return (
    <>
      <PageTitle
        back={
          <Link href={`/groups/${groupId}`} className="text-sm text-pine-800 underline">
            ← {group.data?.name ?? "Группа"}
          </Link>
        }
      >
        Мой вишлист
      </PageTitle>
      {wishlist.isPending && <Loading />}
      {wishlist.isError && <ErrorState error={wishlist.error} onRetry={() => wishlist.refetch()} />}
      {wishlist.data && <WishlistForm groupId={groupId} initial={wishlist.data} drawn={group.data?.state === "DRAWN"} />}
    </>
  );
}

function WishlistForm({ groupId, initial, drawn }: { groupId: string; initial: Wishlist; drawn: boolean }) {
  const save = useSaveWishlist(groupId);
  const form = useForm<WishlistValues>({
    resolver: zodResolver(wishlistSchema),
    defaultValues: {
      items: initial.items.map((i) => ({ id: i.id, title: i.title, comment: i.comment, url: i.url })),
      avoidText: initial.avoidText,
      sizes: initial.sizes,
    },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });
  const { errors, isDirty } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    save.mutate(toWishlist(values), { onSuccess: () => form.reset(values) });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-stone-700">
        Вишлист увидит только ваш Санта — и только после жеребьёвки.
        {drawn && " Санта получит уведомление, что вишлист обновился."}
      </p>

      <Card title="Что я хочу">
        <div className="flex flex-col gap-4">
          {fields.length === 0 && <p className="text-stone-600">Пока пусто. Можно оставить и так — Санта спросит в чате.</p>}
          {fields.map((field, index) => (
            <fieldset key={field.id} className="flex flex-col gap-3 rounded-xl border border-stone-200 p-3">
              <legend className="px-1 text-sm font-medium text-stone-600">Пункт {index + 1}</legend>
              <Field label="Что подарить" error={errors.items?.[index]?.title?.message} required>
                {(a11y) => <Input {...a11y} placeholder="Например, тёплые носки" {...form.register(`items.${index}.title`)} />}
              </Field>
              <Field label="Комментарий" error={errors.items?.[index]?.comment?.message}>
                {(a11y) => <Input {...a11y} placeholder="Цвет, модель, где купить" {...form.register(`items.${index}.comment`)} />}
              </Field>
              <Field label="Ссылка" error={errors.items?.[index]?.url?.message}>
                {(a11y) => <Input {...a11y} type="url" inputMode="url" placeholder="https://" {...form.register(`items.${index}.url`)} />}
              </Field>
              <Button variant="ghost" className="self-start text-berry-700" onClick={() => remove(index)}>
                Убрать пункт
              </Button>
            </fieldset>
          ))}
          {fields.length < MAX_WISHLIST_ITEMS && (
            <Button variant="secondary" onClick={() => append({ title: "", comment: "", url: "" })}>
              Добавить пункт
            </Button>
          )}
          {errors.items?.root?.message && <p className="text-sm text-berry-700">{errors.items.root.message}</p>}
        </div>
      </Card>

      <Card title="Что точно не дарить">
        <Field label="Чего не надо" error={errors.avoidText?.message}>
          {(a11y) => <Textarea {...a11y} placeholder="Например, сладкое и свечи" {...form.register("avoidText")} />}
        </Field>
      </Card>

      <Card title="Размеры">
        <Field label="Если хотите одежду" error={errors.sizes?.message} hint="Необязательно.">
          {(a11y) => <Input {...a11y} placeholder="Например, футболка M, носки 38–40" {...form.register("sizes")} />}
        </Field>
      </Card>

      <InlineError error={save.error} />
      {save.isSuccess && !isDirty && <p role="status" className="text-sm text-pine-700">Вишлист сохранён</p>}

      <div className="sticky bottom-20 md:bottom-4">
        <Button type="submit" className="w-full shadow-lg" loading={save.isPending} disabled={!isDirty}>
          Сохранить вишлист
        </Button>
      </div>
    </form>
  );
}
