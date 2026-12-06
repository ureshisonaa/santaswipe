import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageBubble } from "./MessageBubble";

describe("MessageBubble", () => {
  it("получатель видит подпись «Ваш Санта», а не имя", () => {
    render(
      <MessageBubble
        chat={{ direction: "incoming", recipientName: "Санжар" }}
        mine={false}
        body="Какой у тебя размер?"
        createdAt="2026-12-20T10:00:00Z"
      />,
    );
    expect(screen.getByText("Ваш Санта")).toBeInTheDocument();
    expect(screen.queryByText("Санжар")).not.toBeInTheDocument();
  });

  it("неотправленное сообщение предлагает повторить", () => {
    render(
      <MessageBubble
        chat={{ direction: "outgoing", recipientName: "Алия" }}
        mine
        body="Привет"
        createdAt="2026-12-20T10:00:00Z"
        state="failed"
      />,
    );
    expect(screen.getByRole("button", { name: "Повторить" })).toBeInTheDocument();
  });
});
