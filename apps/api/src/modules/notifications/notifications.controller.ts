import { Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query } from "@nestjs/common";
import { pageQuerySchema, type AppNotification, type Page } from "@santaswipe/contracts";
import { z } from "zod";
import { CurrentUser } from "../../shared/auth.decorators";
import { decodeCursor, encodeCursor } from "../../shared/cursor";
import { Database, iso, isoRequired } from "../../shared/db";
import { notFound } from "../../shared/errors";
import type { AuthUser } from "../../shared/request";
import { parse } from "../../shared/validation";

const cursorSchema = z.object({ t: z.string(), id: z.uuid() });

interface Row {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  created_at: Date;
  read_at: Date | null;
}

@Controller("notifications")
export class NotificationsController {
  constructor(private readonly db: Database) {}

  @Get()
  async list(@CurrentUser() user: AuthUser, @Query() query: unknown): Promise<Page<AppNotification>> {
    const { cursor, limit } = parse(pageQuerySchema, query);
    const after = decodeCursor(cursorSchema, cursor);
    const rows = await this.db.query<Row>(
      `SELECT id, type, title, body, link, created_at, read_at FROM notifications
       WHERE user_id = $1 AND ($2::timestamptz IS NULL OR (created_at, id) < ($2::timestamptz, $3::uuid))
       ORDER BY created_at DESC, id DESC
       LIMIT $4`,
      [user.id, after?.t ?? null, after?.id ?? null, limit + 1],
    );
    const page = rows.slice(0, limit);
    const last = page[page.length - 1];
    return {
      items: page.map((r) => ({
        id: r.id,
        type: r.type,
        title: r.title,
        body: r.body,
        link: r.link,
        createdAt: isoRequired(r.created_at),
        readAt: iso(r.read_at),
      })),
      nextCursor: rows.length > limit && last ? encodeCursor({ t: isoRequired(last.created_at), id: last.id }) : null,
    };
  }

  @Post(":id/read")
  @HttpCode(204)
  async read(@CurrentUser() user: AuthUser, @Param("id", new ParseUUIDPipe()) id: string): Promise<void> {
    const rows = await this.db.query(
      `UPDATE notifications SET read_at = COALESCE(read_at, now()) WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, user.id],
    );
    if (rows.length === 0) throw notFound();
  }
}
