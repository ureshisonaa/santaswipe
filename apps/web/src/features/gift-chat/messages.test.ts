import { describe, expect, it } from "vitest";
import type { GiftMessage } from "@/lib/api/contract";
import { authorLabel, chatTitle } from "./labels";
import { mergeMessages, newestMessageId, type PendingMessage } from "./messages";

const msg = (id: string, at: string, extra: Partial<GiftMessage> = {}): GiftMessage => ({
  id,
  clientMessageId: null,
  body: id,
  createdAt: at,
  mine: false,
  ...extra,
});

describe("mergeMessages", () => {
  it("переворачивает страницы в хронологический порядок и убирает дубли", () => {
    const newest = [msg("3", "2026-12-20T10:03:00Z"), msg("2", "2026-12-20T10:02:00Z")];
    const older = [msg("2", "2026-12-20T10:02:00Z"), msg("1", "2026-12-20T10:01:00Z")];

    const ids = mergeMessages([newest, older], []).map((m) => (m.kind === "sent" ? m.message.id : "?"));
    expect(ids).toEqual(["1", "2", "3"]);
  });

  it("прячет черновик, который сервер уже принял", () => {
    const pending: PendingMessage[] = [
      { clientMessageId: "c1", body: "привет", createdAt: "2026-12-20T10:05:00Z", failed: false },
      { clientMessageId: "c2", body: "как дела", createdAt: "2026-12-20T10:06:00Z", failed: true },
    ];
    const pages = [[msg("9", "2026-12-20T10:05:01Z", { clientMessageId: "c1", mine: true })]];

    const result = mergeMessages(pages, pending);
    expect(result).toHaveLength(2);
    expect(result[1]).toMatchObject({ kind: "pending", message: { clientMessageId: "c2" } });
  });
});

describe("newestMessageId", () => {
  it("находит самое новое сообщение на любой странице", () => {
    expect(newestMessageId([[msg("1", "2026-12-20T10:00:00Z")], [msg("2", "2026-12-20T11:00:00Z")]])).toBe("2");
    expect(newestMessageId([])).toBeNull();
  });
});

describe("подписи анонимного чата", () => {
  it("во входящем чате имя Санты не показывается, даже если пришло с сервера", () => {
    const incoming = { direction: "incoming" as const, recipientName: "Айгерим" };
    expect(chatTitle(incoming)).toBe("Ваш Санта");
    expect(authorLabel(incoming, false)).toBe("Ваш Санта");
    expect(authorLabel(incoming, true)).toBe("Вы");
  });

  it("в исходящем чате видно имя получателя", () => {
    expect(authorLabel({ direction: "outgoing", recipientName: "Данияр" }, false)).toBe("Данияр");
  });
});
