import { z } from "zod";
import type { SwipeDecision } from "@/lib/api/contract";
import { demoCatalog, type DemoMode } from "./catalog";

const deckSchema = z
  .object({
    decisions: z.array(z.object({ id: z.string(), decision: z.enum(["LIKE", "SKIP"]) }).strict()).max(10),
    matchId: z.string().nullable(),
  })
  .strict();
const sessionSchema = z
  .object({ activeMode: z.enum(["people", "groups"]), people: deckSchema, groups: deckSchema })
  .strict();
export type DemoDeck = z.infer<typeof deckSchema>;
export type DemoSession = z.infer<typeof sessionSchema>;

export function emptyDemoSession(): DemoSession {
  return { activeMode: "people", people: { decisions: [], matchId: null }, groups: { decisions: [], matchId: null } };
}

export function matchPool(mode: DemoMode, decisions: DemoDeck["decisions"]): readonly string[] {
  const catalog = demoCatalog(mode);
  const likes = decisions.filter((entry) => entry.decision === "LIKE").map((entry) => entry.id);
  return likes.length ? likes : catalog.map((entry) => entry.id);
}

/** Случайность — только после последнего свайпа; выбранный id сохраняется. */
export function applyDemoDecision(
  session: DemoSession,
  mode: DemoMode,
  id: string,
  decision: SwipeDecision,
  random: () => number = Math.random,
): DemoSession {
  const deck = session[mode];
  const catalog = demoCatalog(mode);
  const nextCard = catalog.find((entry) => !deck.decisions.some((past) => past.id === entry.id));
  if (deck.matchId || !nextCard || nextCard.id !== id) return session;
  const decisions = [...deck.decisions, { id, decision }];
  let matchId: string | null = null;
  if (decisions.length === catalog.length) {
    const pool = matchPool(mode, decisions);
    const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
    matchId = pool[index]!;
  }
  return { ...session, [mode]: { decisions, matchId } };
}

export function restoreDemoSession(raw: string | null): DemoSession {
  if (!raw) return emptyDemoSession();
  try {
    const parsed = sessionSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return emptyDemoSession();
    const result = parsed.data;
    for (const mode of ["people", "groups"] as const) {
      const catalog = demoCatalog(mode);
      const deck = result[mode];
      const ordered = deck.decisions.every((entry, index) => entry.id === catalog[index]?.id);
      const complete = deck.decisions.length === catalog.length;
      const validMatch = complete
        ? Boolean(deck.matchId && matchPool(mode, deck.decisions).includes(deck.matchId))
        : deck.matchId === null;
      if (!ordered || !validMatch) result[mode] = emptyDemoSession()[mode];
    }
    return result;
  } catch {
    return emptyDemoSession();
  }
}
