import { z } from "zod";
import type { Wishlist } from "@/lib/api/contract";
import { safeExternalUrl } from "@/lib/navigation";

export const MAX_WISHLIST_ITEMS = 20;

const item = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Напишите, что это").max(120, "До 120 символов"),
  comment: z.string().trim().max(300, "До 300 символов"),
  url: z
    .string()
    .trim()
    .max(500, "Слишком длинная ссылка")
    .refine((value) => value === "" || safeExternalUrl(value) !== null, "Ссылка должна начинаться с https:// или http://"),
});

export const wishlistSchema = z.object({
  items: z.array(item).max(MAX_WISHLIST_ITEMS, `Не больше ${MAX_WISHLIST_ITEMS} пунктов`),
  avoidText: z.string().trim().max(500, "До 500 символов"),
  sizes: z.string().trim().max(200, "До 200 символов"),
});

export type WishlistValues = z.infer<typeof wishlistSchema>;

export function toWishlist(values: WishlistValues): Wishlist {
  return {
    items: values.items.map((i) => ({
      ...(i.id ? { id: i.id } : {}),
      title: i.title.trim(),
      comment: i.comment.trim(),
      url: i.url.trim(),
    })),
    avoidText: values.avoidText.trim(),
    sizes: values.sizes.trim(),
  };
}
