/**
 * Серверная жеребьёвка (раздел 6 ТЗ).
 *
 * Участники — индексы 0..n-1. allowed[g][r] — может ли g дарить r: без себя
 * и без запретов. Назначение — совершенное паросочетание в двудольном графе
 * «дарители → получатели», которое ищем алгоритмом увеличивающих путей (Кун).
 *
 * Кроме существования решения проверяем, что запреты не выдают пары:
 *  - ребро «вынуждено», если оно есть в каждом полном решении. Достаточно
 *    проверить рёбра одного найденного решения M: вынужденное ребро обязано
 *    быть и в M. Убираем ребро и ищем решение заново;
 *  - для групп от 4 человек то же самое при каждом допустимом назначении
 *    организатора: он знает своего получателя и все запреты.
 *
 * Модуль не знает ни id пользователей, ни БД: так его легко проверить
 * исчерпывающими тестами. Результаты проверок наружу не выходят — только
 * итог OK / IMPOSSIBLE / REVEALS_PAIR.
 */

export type Allowed = boolean[][];
export type Shuffle = <T>(items: readonly T[]) => T[];

export type ConstraintCheck = "OK" | "IMPOSSIBLE" | "REVEALS_PAIR";

export type DrawOutcome =
  | { ok: true; recipientOf: number[] }
  | { ok: false; reason: Exclude<ConstraintCheck, "OK"> };

const identity: Shuffle = (items) => [...items];

export function buildAllowed(n: number, forbidden: Iterable<readonly [number, number]>): Allowed {
  const allowed: Allowed = Array.from({ length: n }, (_, g) => Array.from({ length: n }, (_, r) => g !== r));
  for (const [g, r] of forbidden) {
    const row = allowed[g];
    if (row && r >= 0 && r < n) row[r] = false;
  }
  return allowed;
}

/**
 * Совершенное паросочетание или null. Порядок обхода дарителей и их
 * получателей перемешивается — так результат случайный, хотя и не строго
 * равномерный по всем вариантам (ограничение описано в ТЗ).
 */
export function findPerfectMatching(allowed: Allowed, shuffle: Shuffle = identity): number[] | null {
  const n = allowed.length;
  const giverOf = new Array<number>(n).fill(-1);
  const neighbours = allowed.map((row) =>
    shuffle(row.flatMap((ok, r) => (ok ? [r] : []))),
  );

  const augment = (g: number, visited: boolean[]): boolean => {
    for (const r of neighbours[g]!) {
      if (visited[r]) continue;
      visited[r] = true;
      const current = giverOf[r]!;
      if (current === -1 || augment(current, visited)) {
        giverOf[r] = g;
        return true;
      }
    }
    return false;
  };

  for (const g of shuffle(Array.from({ length: n }, (_, i) => i))) {
    if (!augment(g, new Array<boolean>(n).fill(false))) return null;
  }

  const recipientOf = new Array<number>(n).fill(-1);
  giverOf.forEach((g, r) => {
    recipientOf[g] = r;
  });
  return recipientOf;
}

function without(allowed: Allowed, g: number, r: number): Allowed {
  const copy = allowed.map((row) => [...row]);
  copy[g]![r] = false;
  return copy;
}

/** g дарит только r, и r получает только от g. */
function fixEdge(allowed: Allowed, g: number, r: number): Allowed {
  return allowed.map((row, giver) => row.map((ok, recipient) => (giver === g ? recipient === r : recipient === r ? giver === g : ok)));
}

/** Есть ли ребро, присутствующее в каждом полном решении (кроме рёбер skipGiver). */
function hasForcedEdge(allowed: Allowed, matching: number[], skipGiver = -1): boolean {
  return matching.some((r, g) => g !== skipGiver && findPerfectMatching(without(allowed, g, r)) === null);
}

/**
 * Проверка набора запретов без выбора результата. Используется и при
 * сохранении запретов, и перед жеребьёвкой.
 */
export function checkConstraints(allowed: Allowed, organizer: number): ConstraintCheck {
  const matching = findPerfectMatching(allowed);
  if (!matching) return "IMPOSSIBLE";
  if (hasForcedEdge(allowed, matching)) return "REVEALS_PAIR";

  // В группе из 3 человек своё назначение и так выдаёт остальных — это
  // математическое ограничение, о нём предупреждает интерфейс.
  const n = allowed.length;
  if (n >= 4 && organizer >= 0 && organizer < n) {
    for (let r = 0; r < n; r++) {
      if (!allowed[organizer]![r]) continue;
      const fixed = fixEdge(allowed, organizer, r);
      const conditional = findPerfectMatching(fixed);
      if (!conditional) continue; // такого назначения организатора не бывает
      if (hasForcedEdge(fixed, conditional, organizer)) return "REVEALS_PAIR";
    }
  }
  return "OK";
}

export function runDraw(allowed: Allowed, organizer: number, shuffle: Shuffle): DrawOutcome {
  const check = checkConstraints(allowed, organizer);
  if (check !== "OK") return { ok: false, reason: check };
  const recipientOf = findPerfectMatching(allowed, shuffle);
  // checkConstraints уже нашёл решение, так что null здесь — ошибка в коде.
  if (!recipientOf) throw new Error("Решение пропало между проверкой и жеребьёвкой");
  return { ok: true, recipientOf };
}

/** Инварианты результата — дополнительная страховка перед записью в БД. */
export function isValidAssignment(allowed: Allowed, recipientOf: number[]): boolean {
  const n = allowed.length;
  if (recipientOf.length !== n) return false;
  const seen = new Set<number>();
  for (let g = 0; g < n; g++) {
    const r = recipientOf[g]!;
    if (r === g || r < 0 || r >= n || !allowed[g]![r] || seen.has(r)) return false;
    seen.add(r);
  }
  return true;
}
