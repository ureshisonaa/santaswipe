import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DemoDiscoveryScreen } from "./DemoDiscoveryScreen";

const { me } = vi.hoisted(() => ({ me: { id: "demo-ui-test", onboarding: { answers: { city: "Караганда" } } } }));
vi.mock("@/features/auth/api", () => ({ useMe: () => ({ data: me }) }));
// В jsdom нет matchMedia; по умолчанию «без анимаций», чтобы решения применялись сразу.
function setReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduce }) as unknown as typeof window.matchMedia;
}
beforeEach(() => {
  localStorage.clear();
  me.onboarding.answers.city = "Караганда";
  setReducedMotion(true);
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value() {
      this.setAttribute("open", "");
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value() {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Демолента", () => {
  it("после 10 свайпов показывает мэтч и сохраняет его при повторном открытии", async () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0.99);
    render(<DemoDiscoveryScreen />);
    await screen.findByRole("heading", { name: "Алия, 21" });
    for (let i = 0; i < 10; i += 1)
      fireEvent.click(screen.getByRole("button", { name: i < 2 ? "Карточка нравится" : "Пропустить карточку" }));
    const modal = await screen.findByRole("dialog");
    expect(within(modal).getByRole("heading", { name: "Группа «Настолки и мандарины»" })).toBeInTheDocument();
    expect(random).toHaveBeenCalledTimes(1);
    cleanup();
    render(<DemoDiscoveryScreen />);
    expect(
      within(await screen.findByRole("dialog")).getByRole("heading", { name: "Группа «Настолки и мандарины»" }),
    ).toBeInTheDocument();
    expect(random).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Посмотреть совпадение" }));
    fireEvent.click(screen.getByRole("button", { name: "Пройти ещё раз" }));
    expect(await screen.findByRole("heading", { name: "Алия, 21" })).toBeInTheDocument();
  });
  it("переключает независимые ленты и восстанавливает выбранную вкладку", async () => {
    render(<DemoDiscoveryScreen />);
    await screen.findByRole("heading", { name: "Алия, 21" });
    fireEvent.click(screen.getByRole("button", { name: "Карточка нравится" }));
    fireEvent.click(screen.getByRole("button", { name: "Группы 10" }));
    expect(await screen.findByRole("heading", { name: "Код, кофе и подарки" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Пропустить карточку" }));
    cleanup();
    render(<DemoDiscoveryScreen />);
    expect(await screen.findByRole("heading", { name: "Книги под ёлкой" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Люди 10" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Данияр, 23" })).toBeInTheDocument());
  });
  it("кнопка смахивает карточку с анимацией, а не убирает её сразу", () => {
    vi.useFakeTimers();
    setReducedMotion(false);
    render(<DemoDiscoveryScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Карточка нравится" }));
    expect(screen.getByRole("heading", { name: "Алия, 21" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Алия/ }).style.transform).toMatch(/translateX\(\d/);
    act(() => vi.runAllTimers());
    expect(screen.getByRole("heading", { name: "Данияр, 23" })).toBeInTheDocument();
    vi.useRealTimers();
  });
  it("показывает карточки только жителям Караганды", () => {
    me.onboarding.answers.city = "Алматы";
    render(<DemoDiscoveryScreen />);
    expect(screen.getByText("В городе Алматы пока нет демокарточек")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Карточка нравится" })).not.toBeInTheDocument();
  });
});
