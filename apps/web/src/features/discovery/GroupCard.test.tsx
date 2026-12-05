import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { DiscoverableGroup } from "@/lib/api/contract";
import { GroupCard } from "./GroupCard";

const group: DiscoverableGroup = {
  id: "g1",
  name: "Настолки по пятницам",
  description: "Играем и меняемся подарками в антикафе.",
  city: { id: "ala", name: "Алматы" },
  format: "OFFLINE",
  interests: [
    { id: "i1", name: "Кино" },
    { id: "i2", name: "Настольные игры" },
  ],
  sharedInterestIds: ["i2"],
  budgetMinor: 500_000,
  currency: "KZT",
  drawAt: "2026-12-15T14:00:00Z",
  giftAt: "2026-12-27T14:00:00Z",
  timezone: "Asia/Almaty",
  memberCount: 6,
  capacity: 8,
};

describe("GroupCard", () => {
  it("показывает общие интересы первыми", () => {
    render(<GroupCard group={group} />);
    const items = within(screen.getByRole("list", { name: "Интересы группы" })).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Настольные игры");
    expect(screen.getByText("1 общий интерес")).toBeInTheDocument();
  });

  it("предупреждает, когда мест почти не осталось", () => {
    render(<GroupCard group={group} />);
    expect(screen.getByText(/осталось 2/)).toBeInTheDocument();
  });
});
