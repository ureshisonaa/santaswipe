import { describe, expect, it } from "vitest";
import { secureShuffle } from "../../../shared/crypto";
import { buildAllowed, checkConstraints, findPerfectMatching, isValidAssignment, runDraw } from "./draw";

const ORGANIZER = 0;

describe("runDraw без запретов", () => {
  for (const n of [3, 4, 5, 6, 12]) {
    it(`${n} участников: каждый дарит и получает ровно один раз, не себе`, () => {
      const allowed = buildAllowed(n, []);
      for (let run = 0; run < 50; run++) {
        const outcome = runDraw(allowed, ORGANIZER, secureShuffle);
        expect(outcome.ok).toBe(true);
        if (outcome.ok) expect(isValidAssignment(allowed, outcome.recipientOf)).toBe(true);
      }
    });
  }

  it("результат действительно случайный", () => {
    const allowed = buildAllowed(5, []);
    const seen = new Set<string>();
    for (let run = 0; run < 200; run++) {
      const outcome = runDraw(allowed, ORGANIZER, secureShuffle);
      if (outcome.ok) seen.add(outcome.recipientOf.join(","));
    }
    expect(seen.size).toBeGreaterThan(5);
  });
});

describe("невозможные запреты", () => {
  it("у участника не осталось ни одного получателя", () => {
    const allowed = buildAllowed(4, [
      [1, 0],
      [1, 2],
      [1, 3],
    ]);
    expect(runDraw(allowed, ORGANIZER, secureShuffle)).toEqual({ ok: false, reason: "IMPOSSIBLE" });
  });

  it("двоим доступен один и тот же единственный получатель", () => {
    const allowed = buildAllowed(4, [
      [1, 0],
      [1, 2],
      [2, 0],
      [2, 1],
    ]);
    expect(checkConstraints(allowed, ORGANIZER)).toBe("IMPOSSIBLE");
  });
});

describe("запреты, выдающие пару", () => {
  it("3 человека и один направленный запрет: остальное вычисляется", () => {
    expect(checkConstraints(buildAllowed(3, [[1, 2]]), ORGANIZER)).toBe("REVEALS_PAIR");
  });

  it("у участника остался один получатель", () => {
    const allowed = buildAllowed(5, [
      [1, 2],
      [1, 3],
      [1, 4],
    ]);
    expect(checkConstraints(allowed, ORGANIZER)).toBe("REVEALS_PAIR");
  });

  it("условное принуждение: зная своего получателя, организатор вычисляет чужую пару", () => {
    // 0 — организатор; 1 и 2 — пара, которая не дарит друг другу.
    const allowed = buildAllowed(4, [
      [1, 2],
      [2, 1],
    ]);
    // Без знания назначения организатора вынужденных рёбер нет…
    const plain = findPerfectMatching(allowed);
    expect(plain).not.toBeNull();
    // …но если организатор дарит 1, то 3 обязан дарить 2.
    expect(checkConstraints(allowed, ORGANIZER)).toBe("REVEALS_PAIR");
  });

  it("та же пара в группе из 6 — безопасна", () => {
    const allowed = buildAllowed(6, [
      [1, 2],
      [2, 1],
    ]);
    expect(checkConstraints(allowed, ORGANIZER)).toBe("OK");
  });

  it("группа из 3 без запретов допустима (ограничение показывает интерфейс)", () => {
    expect(checkConstraints(buildAllowed(3, []), ORGANIZER)).toBe("OK");
  });
});

describe("случайные конфигурации", () => {
  it("если решение есть, оно удовлетворяет всем инвариантам", () => {
    for (let run = 0; run < 300; run++) {
      const n = 3 + (run % 10);
      const forbidden: [number, number][] = [];
      for (let g = 0; g < n; g++) {
        for (let r = 0; r < n; r++) if (g !== r && Math.random() < 0.15) forbidden.push([g, r]);
      }
      const allowed = buildAllowed(n, forbidden);
      const outcome = runDraw(allowed, ORGANIZER, secureShuffle);
      if (outcome.ok) {
        expect(isValidAssignment(allowed, outcome.recipientOf)).toBe(true);
      } else {
        expect(["IMPOSSIBLE", "REVEALS_PAIR"]).toContain(outcome.reason);
      }
    }
  });

  it("проверка группы из 12 укладывается в доли секунды", () => {
    const allowed = buildAllowed(12, [
      [1, 2],
      [2, 1],
      [3, 4],
      [4, 3],
      [5, 6],
    ]);
    const started = performance.now();
    checkConstraints(allowed, ORGANIZER);
    expect(performance.now() - started).toBeLessThan(500);
  });

  it("корпоративная группа из 300 с запретами проверяется за пару секунд", () => {
    const forbidden: [number, number][] = [];
    for (let i = 1; i < 21; i += 2) forbidden.push([i, i + 1], [i + 1, i]);
    const allowed = buildAllowed(300, forbidden);
    const started = performance.now();
    const outcome = runDraw(allowed, ORGANIZER, secureShuffle);
    expect(outcome.ok && isValidAssignment(allowed, outcome.recipientOf)).toBe(true);
    expect(performance.now() - started).toBeLessThan(5000);
  });
});

/** Эталон перебором всех решений: какие пары вычисляются из запретов. */
function bruteForce(allowed: boolean[][], organizer: number) {
  const n = allowed.length;
  const solutions: number[][] = [];
  const walk = (g: number, used: boolean[], acc: number[]) => {
    if (g === n) return void solutions.push([...acc]);
    for (let r = 0; r < n; r++) {
      if (used[r] || !allowed[g]![r]) continue;
      used[r] = true;
      acc.push(r);
      walk(g + 1, used, acc);
      acc.pop();
      used[r] = false;
    }
  };
  walk(0, new Array<boolean>(n).fill(false), []);
  if (solutions.length === 0) return "IMPOSSIBLE";
  const forced = (pool: number[][], skip: number) =>
    pool[0]!.some((r, g) => g !== skip && pool.every((s) => s[g] === r));
  if (forced(solutions, -1)) return "REVEALS_PAIR";
  if (n >= 4) {
    for (let r = 0; r < n; r++) {
      const pool = solutions.filter((s) => s[organizer] === r);
      if (pool.length && forced(pool, organizer)) return "REVEALS_PAIR";
    }
  }
  return "OK";
}

describe("сверка с перебором", () => {
  it("на случайных запретах для 3–7 человек итог совпадает с полным перебором", () => {
    for (let run = 0; run < 600; run++) {
      const n = 3 + (run % 5);
      const density = [0, 0.1, 0.2, 0.35][run % 4]!;
      const forbidden: [number, number][] = [];
      for (let g = 0; g < n; g++) {
        for (let r = 0; r < n; r++) if (g !== r && Math.random() < density) forbidden.push([g, r]);
      }
      const allowed = buildAllowed(n, forbidden);
      expect(checkConstraints(allowed, ORGANIZER)).toBe(bruteForce(allowed, ORGANIZER));
    }
  });
});
