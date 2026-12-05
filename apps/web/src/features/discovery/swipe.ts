import type { SwipeDecision } from "@/lib/api/contract";

// Порог срабатывания: треть ширины карточки, но не меньше 80 px — чтобы на
// узком телефоне случайное движение пальца не отправляло заявку.
const DISTANCE_RATIO = 0.3;
const MIN_DISTANCE_PX = 80;
// Быстрый короткий «флик» тоже считается решением, если палец прошёл хоть
// немного: иначе любое касание с дрожью превращалось бы в свайп.
const FLICK_VELOCITY_PX_PER_MS = 0.6;
const FLICK_MIN_DISTANCE_PX = 30;
const MAX_ROTATION_DEG = 12;

export interface DragState {
  /** Сдвиг по горизонтали от точки касания, px. */
  dx: number;
  /** Скорость в конце жеста, px/мс; знак совпадает с направлением. */
  velocity: number;
  /** Ширина карточки, px. */
  width: number;
}

/** Решение по завершённому жесту или null, если карточку нужно вернуть на место. */
export function decideSwipe({ dx, velocity, width }: DragState): SwipeDecision | null {
  const threshold = Math.max(MIN_DISTANCE_PX, width * DISTANCE_RATIO);
  const far = Math.abs(dx) >= threshold;
  const flick =
    Math.abs(velocity) >= FLICK_VELOCITY_PX_PER_MS &&
    Math.abs(dx) >= FLICK_MIN_DISTANCE_PX &&
    Math.sign(velocity) === Math.sign(dx);
  if (!far && !flick) return null;
  return dx > 0 ? "LIKE" : "SKIP";
}

/** Наклон карточки во время перетаскивания. */
export function dragRotation(dx: number, width: number): number {
  if (width <= 0) return 0;
  const ratio = Math.max(-1, Math.min(1, dx / width));
  return ratio * MAX_ROTATION_DEG;
}

/** Клавиатура дублирует жесты: → — «Хочу вступить», ← — «Пропустить». */
export function decisionForKey(key: string): SwipeDecision | null {
  if (key === "ArrowRight") return "LIKE";
  if (key === "ArrowLeft") return "SKIP";
  return null;
}
