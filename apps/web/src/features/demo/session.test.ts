import { describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { DEMO_GROUPS, DEMO_PEOPLE, demoCatalog, matchGroup, type DemoMode } from "./catalog";
import { applyDemoDecision, emptyDemoSession, restoreDemoSession, type DemoSession } from "./session";

function finish(mode: DemoMode, likes: number[], random = () => 0.99): DemoSession {
  return demoCatalog(mode).reduce(
    (state, card, index) => applyDemoDecision(state, mode, card.id, likes.includes(index) ? "LIKE" : "SKIP", random),
    emptyDemoSession(),
  );
}

describe("Тестовый каталог и демомэтчи", () => {
  it("содержит ровно 10 уникальных вымышленных людей и 10 групп", () => {
    expect(DEMO_PEOPLE).toHaveLength(10);
    expect(DEMO_GROUPS).toHaveLength(10);
    expect(new Set([...DEMO_PEOPLE, ...DEMO_GROUPS].map((card) => card.id)).size).toBe(20);
    expect(DEMO_GROUPS.every((group) => group.members < group.capacity)).toBe(true);
  });
  it("ведёт каждого человека в существующую группу, у каждой карточки есть фото места", () => {
    for (const person of DEMO_PEOPLE) expect(DEMO_GROUPS).toContain(matchGroup(person));
    for (const card of [...DEMO_PEOPLE, ...DEMO_GROUPS]) {
      expect(existsSync(join(process.cwd(), "public", card.place.photo))).toBe(true);
      expect(card.place.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });
  it("показывает мэтч только после десятого решения и выбирает из понравившихся", () => {
    const random = vi.fn(() => 0.99);
    let state = emptyDemoSession();
    for (const [index, card] of DEMO_PEOPLE.entries()) {
      state = applyDemoDecision(state, "people", card.id, [1, 7].includes(index) ? "LIKE" : "SKIP", random);
      if (index < 9) expect(state.people.matchId).toBeNull();
    }
    expect(random).toHaveBeenCalledTimes(1);
    expect(state.people.matchId).toBe(DEMO_PEOPLE[7]!.id);
    expect(state.groups.decisions).toHaveLength(0);
  });
  it("если всё пропущено, всё равно показывает случайный демонстрационный мэтч", () => {
    expect(finish("groups", [], () => 0).groups.matchId).toBe(DEMO_GROUPS[0]!.id);
    expect(finish("groups", [], () => 0.9999).groups.matchId).toBe(DEMO_GROUPS[9]!.id);
  });
  it("игнорирует двойное решение и чужой или несвоевременный ID", () => {
    const empty = emptyDemoSession();
    expect(applyDemoDecision(empty, "people", DEMO_GROUPS[0]!.id, "LIKE")).toBe(empty);
    expect(applyDemoDecision(empty, "people", DEMO_PEOPLE[3]!.id, "LIKE")).toBe(empty);
    const one = applyDemoDecision(empty, "people", DEMO_PEOPLE[0]!.id, "LIKE");
    expect(applyDemoDecision(one, "people", DEMO_PEOPLE[0]!.id, "SKIP")).toBe(one);
    const done = finish("people", [1]);
    expect(applyDemoDecision(done, "people", DEMO_PEOPLE[9]!.id, "LIKE")).toBe(done);
  });
  it("восстанавливает оба маршрута, активную вкладку и уже выбранный мэтч", () => {
    let state = finish("people", [2, 4]);
    state = applyDemoDecision({ ...state, activeMode: "groups" }, "groups", DEMO_GROUPS[0]!.id, "LIKE");
    expect(restoreDemoSession(JSON.stringify(state))).toEqual(state);
  });
  it("сбрасывает испорченное хранилище и не принимает мэтч вне понравившихся", () => {
    expect(restoreDemoSession("broken json")).toEqual(emptyDemoSession());
    const state = finish("people", [0]);
    state.people.matchId = DEMO_PEOPLE[9]!.id;
    expect(restoreDemoSession(JSON.stringify(state)).people).toEqual(emptyDemoSession().people);
    const other = emptyDemoSession();
    other.groups.decisions.push({ id: "real-user-id", decision: "LIKE" });
    expect(restoreDemoSession(JSON.stringify(other))).toEqual(emptyDemoSession());
  });
});
