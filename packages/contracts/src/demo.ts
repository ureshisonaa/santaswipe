import { z } from "zod";

/** Готовые группы для показа жюри: каждая — отдельный этап сценария ТЗ. */
export const DEMO_SCENARIOS = ["manual-draw", "auto-draw", "impossible", "exchange", "reveal", "corporate"] as const;
export type DemoScenario = (typeof DEMO_SCENARIOS)[number];

export const demoScenarioSchema = z.object({ scenario: z.enum(DEMO_SCENARIOS) }).strict();

export interface DemoScenarioResult {
  groupId: string;
}
