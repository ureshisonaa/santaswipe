/**
 * Серверная жеребьёвка (раздел 6 ТЗ).
 *
 * Участники — индексы 0..n-1. allowed[g][r] — может ли g дарить r: без себя
 * и без запретов. Назначение — совершенное паросочетание в двудольном графе
 * «дарители → получатели», которое ищем алгоритмом увеличивающих путей (Кун).
 *
 * Кроме существования решения проверяем, что запреты не выдают пары:
 *  - ребро «вынуждено», если оно есть в каждом полном решении. Ищем его
 *    по одному найденному решению M через компоненты сильной связности:
 *    вынужденное ребро обязано быть и в M;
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
  const neighbours = allowed.map((row) => shuffle(row.flatMap((ok, r) => (ok ? [r] : []))));
  for (const g of shuffle(Array.from({ length: n }, (_, i) => i))) {
    if (!augment(neighbours, giverOf, g, new Array<boolean>(n).fill(false))) return null;
  }
  return toRecipients(giverOf);
}

/** Увеличивающий путь от свободного дарителя g; giverOf меняется на месте. */
function augment(neighbours: number[][], giverOf: number[], g: number, visited: boolean[]): boolean {
  for (const r of neighbours[g]!) {
    if (visited[r]) continue;
    visited[r] = true;
    const current = giverOf[r]!;
    if (current === -1 || augment(neighbours, giverOf, current, visited)) {
      giverOf[r] = g;
      return true;
    }
  }
  return false;
}

function toRecipients(giverOf: number[]): number[] {
  const recipientOf = new Array<number>(giverOf.length).fill(-1);
  giverOf.forEach((g, r) => {
    recipientOf[g] = r;
  });
  return recipientOf;
}

/**
 * Решение, где g дарит r, из готового решения base: g забирает r, прежний
 * даритель r остаётся без пары, и одного увеличивающего пути хватает, чтобы
 * достроить решение (или понять, что его нет). O(n²) вместо поиска с нуля.
 */
function rematch(fixed: Allowed, base: number[], g: number, r: number): number[] | null {
  if (base[g] === r) return [...base];
  const n = base.length;
  const giverOf = new Array<number>(n).fill(-1);
  base.forEach((recipient, giver) => {
    giverOf[recipient] = giver;
  });
  const displaced = giverOf[r]!;
  giverOf[base[g]!] = -1;
  giverOf[r] = g;
  const neighbours = fixed.map((row) => row.flatMap((ok, recipient) => (ok ? [recipient] : [])));
  if (!augment(neighbours, giverOf, displaced, new Array<boolean>(n).fill(false))) return null;
  return toRecipients(giverOf);
}

/** g дарит только r, и r получает только от g. */
function fixEdge(allowed: Allowed, g: number, r: number): Allowed {
  return allowed.map((row, giver) => row.map((ok, recipient) => (giver === g ? recipient === r : recipient === r ? giver === g : ok)));
}

/**
 * Компоненты сильной связности (Тарьян, без рекурсии): для больших групп
 * глубина стека не растёт с числом участников.
 */
function stronglyConnected(adjacency: number[][]): number[] {
  const size = adjacency.length;
  const index = new Array<number>(size).fill(-1);
  const low = new Array<number>(size).fill(0);
  const component = new Array<number>(size).fill(-1);
  const onStack = new Array<boolean>(size).fill(false);
  const stack: number[] = [];
  let counter = 0;
  let components = 0;

  for (let root = 0; root < size; root++) {
    if (index[root] !== -1) continue;
    const frames: [node: number, next: number][] = [[root, 0]];
    index[root] = low[root] = counter++;
    stack.push(root);
    onStack[root] = true;
    while (frames.length) {
      const frame = frames[frames.length - 1]!;
      const [node, next] = frame;
      const edges = adjacency[node]!;
      if (next < edges.length) {
        frame[1]++;
        const to = edges[next]!;
        if (index[to] === -1) {
          index[to] = low[to] = counter++;
          stack.push(to);
          onStack[to] = true;
          frames.push([to, 0]);
        } else if (onStack[to]) {
          low[node] = Math.min(low[node]!, index[to]!);
        }
        continue;
      }
      frames.pop();
      const parent = frames[frames.length - 1];
      if (parent) low[parent[0]] = Math.min(low[parent[0]]!, low[node]!);
      if (low[node] === index[node]) {
        let member: number;
        do {
          member = stack.pop()!;
          onStack[member] = false;
          component[member] = components;
        } while (member !== node);
        components++;
      }
    }
  }
  return component;
}

/**
 * Есть ли ребро, присутствующее в каждом полном решении (кроме рёбер skipGiver).
 * Ребро решения M необязательно, только если лежит на чередующемся цикле:
 * в графе «даритель → получатель» по рёбрам вне M и «получатель → даритель»
 * по рёбрам M его концы в одной компоненте сильной связности. Это O(n²)
 * вместо n повторных поисков решения — важно для корпоративных групп.
 */
function hasForcedEdge(allowed: Allowed, matching: number[], skipGiver = -1): boolean {
  const n = allowed.length;
  const adjacency: number[][] = Array.from({ length: 2 * n }, () => []);
  allowed.forEach((row, g) => {
    row.forEach((ok, r) => {
      if (ok && matching[g] !== r) adjacency[g]!.push(n + r);
    });
  });
  matching.forEach((r, g) => adjacency[n + r]!.push(g));
  const component = stronglyConnected(adjacency);
  return matching.some((r, g) => g !== skipGiver && component[g] !== component[n + r]);
}

/**
 * Проверка набора запретов без выбора результата. Используется и при
 * сохранении запретов, и перед жеребьёвкой.
 */
export function checkConstraints(allowed: Allowed, organizer: number): ConstraintCheck {
  // Без запретов от 4 человек ни одна пара не вычисляется — даже организатором,
  // знающим своего получателя. Быстрый путь для больших корпоративных групп.
  if (allowed.length >= 4 && allowed.every((row, g) => row.every((ok, r) => ok === (g !== r)))) return "OK";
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
      const conditional = rematch(fixed, matching, organizer, r);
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
