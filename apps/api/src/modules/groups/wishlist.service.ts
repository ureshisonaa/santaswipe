import { Injectable } from "@nestjs/common";
import { ERROR_CODES, type Wishlist } from "@santaswipe/contracts";
import { Database, one, type Queryable } from "../../shared/db";
import { conflict, notFound } from "../../shared/errors";
import { GroupsService } from "./groups.service";

export type WishlistChangedListener = (tx: Queryable, groupId: string, ownerId: string) => Promise<void>;

@Injectable()
export class WishlistService {
  // Exchanges подписывается, чтобы нейтрально уведомить дарителя. Groups при
  // этом не зависит от Exchanges и не знает, кто чей даритель.
  private readonly listeners: WishlistChangedListener[] = [];

  constructor(
    private readonly db: Database,
    private readonly groups: GroupsService,
  ) {}

  onChanged(listener: WishlistChangedListener) {
    this.listeners.push(listener);
  }

  async get(groupId: string, userId: string): Promise<Wishlist> {
    await this.groups.assertMember(this.db, groupId, userId);
    return this.groups.getWishlist(this.db, groupId, userId);
  }

  async save(groupId: string, userId: string, input: Wishlist): Promise<Wishlist> {
    return this.db.transaction(async (tx) => {
      const group = await this.groups.lockGroup(tx, groupId);
      if (!group) throw notFound("Группа не найдена");
      await this.groups.assertMember(tx, groupId, userId);
      if (group.state !== "OPEN" && group.state !== "DRAFT" && group.state !== "DRAWN") {
        throw conflict(ERROR_CODES.GROUP_NOT_OPEN, "Обмен завершён, вишлист больше не меняется");
      }

      const wishlist = await one<{ id: string }>(
        tx,
        `INSERT INTO wishlists (group_id, user_id, avoid_text, sizes) VALUES ($1, $2, $3, $4)
         ON CONFLICT (group_id, user_id) DO UPDATE SET avoid_text = EXCLUDED.avoid_text, sizes = EXCLUDED.sizes, updated_at = now()
         RETURNING id`,
        [groupId, userId, input.avoidText, input.sizes],
      );
      await tx.query(`DELETE FROM wishlist_items WHERE wishlist_id = $1`, [wishlist!.id]);
      for (const [position, item] of input.items.entries()) {
        await tx.query(
          `INSERT INTO wishlist_items (wishlist_id, position, title, comment, url) VALUES ($1, $2, $3, $4, $5)`,
          [wishlist!.id, position, item.title, item.comment, item.url],
        );
      }

      if (group.state === "DRAWN") {
        for (const listener of this.listeners) await listener(tx, groupId, userId);
      }
      return this.groups.getWishlist(tx, groupId, userId);
    });
  }
}
