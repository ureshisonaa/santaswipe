import type { Exclusion } from "@/lib/api/contract";

const keyOf = (e: Exclusion) => `${e.giverId}>${e.recipientId}`;

/** Добавить запрет. «В обе стороны» — это два отдельных направленных запрета. */
export function addExclusion(
  list: Exclusion[],
  firstId: string,
  secondId: string,
  bothWays: boolean,
): Exclusion[] {
  if (firstId === secondId) return list;

  const wanted: Exclusion[] = [{ giverId: firstId, recipientId: secondId }];
  if (bothWays) wanted.push({ giverId: secondId, recipientId: firstId });

  const existing = new Set(list.map(keyOf));
  return [...list, ...wanted.filter((e) => !existing.has(keyOf(e)))];
}

export function removeExclusion(list: Exclusion[], target: Exclusion): Exclusion[] {
  const key = keyOf(target);
  return list.filter((e) => keyOf(e) !== key);
}

export interface ExclusionRow {
  firstId: string;
  secondId: string;
  mutual: boolean;
}

/** Для списка на экране склеиваем A→B и B→A в одну строку «взаимно». */
export function toRows(list: Exclusion[]): ExclusionRow[] {
  const keys = new Set(list.map(keyOf));
  const seen = new Set<string>();
  const rows: ExclusionRow[] = [];

  for (const e of list) {
    if (seen.has(keyOf(e))) continue;
    seen.add(keyOf(e));

    const reverse = { giverId: e.recipientId, recipientId: e.giverId };
    const mutual = keys.has(keyOf(reverse));
    if (mutual) seen.add(keyOf(reverse));

    rows.push({ firstId: e.giverId, secondId: e.recipientId, mutual });
  }
  return rows;
}

export function removeRow(list: Exclusion[], row: ExclusionRow): Exclusion[] {
  let next = removeExclusion(list, { giverId: row.firstId, recipientId: row.secondId });
  if (row.mutual) next = removeExclusion(next, { giverId: row.secondId, recipientId: row.firstId });
  return next;
}

/**
 * Сколько получателей осталось у каждого дарителя. Это только подсказка:
 * окончательно запреты проверяет сервер (CONSTRAINTS_REVEAL_PAIR), но если
 * у кого-то остался один вариант, предупредить можно сразу.
 */
export function optionsLeft(list: Exclusion[], memberIds: string[]): Map<string, number> {
  const banned = new Set(list.map(keyOf));
  const result = new Map<string, number>();
  for (const giver of memberIds) {
    let count = 0;
    for (const recipient of memberIds) {
      if (giver !== recipient && !banned.has(`${giver}>${recipient}`)) count += 1;
    }
    result.set(giver, count);
  }
  return result;
}
