"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { SwipeDecision } from "@/lib/api/contract";
import { cn } from "@/lib/cn";
import { decideSwipe, decisionForKey, dragRotation } from "./swipe";

// Совпадает с duration-300 у класса вылета: решение применяем, когда карточка уже улетела.
const EXIT_MS = 300;
const DRAG_START_PX = 8;

/** Кнопки под карточкой смахивают её с той же анимацией, что и жест. */
export interface SwipeableCardHandle {
  swipe: (decision: SwipeDecision) => void;
}

interface SwipeableCardProps {
  ref?: Ref<SwipeableCardHandle>;
  label: string;
  disabled?: boolean;
  onDecide: (decision: SwipeDecision) => void;
  children: ReactNode;
  likeLabel?: string;
  className?: string;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Карточка, которую можно смахнуть пальцем, мышью или стрелками. Кнопки под
 * карточкой делают то же самое — жест только ускоряет работу.
 */
export function SwipeableCard({
  ref: handle,
  label,
  disabled,
  onDecide,
  children,
  likeLabel = "Хочу вступить",
  className,
}: SwipeableCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const last = useRef<{ x: number; t: number; v: number }>({ x: 0, t: 0, v: 0 });
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  // Ширину меряем в обработчиках, а не при рендере: так рендер не читает DOM.
  const [width, setWidth] = useState(360);
  const [leaving, setLeaving] = useState<SwipeDecision | null>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(exitTimer.current), []);
  useImperativeHandle(handle, () => ({ swipe: leave }));

  function leave(decision: SwipeDecision) {
    if (disabled || leaving) return;
    if (ref.current) setWidth(ref.current.offsetWidth);
    if (prefersReducedMotion()) {
      onDecide(decision);
      return;
    }
    setLeaving(decision);
    exitTimer.current = setTimeout(() => onDecide(decision), EXIT_MS);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || leaving || event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    if (ref.current) setWidth(ref.current.offsetWidth);
    last.current = { x: event.clientX, t: event.timeStamp, v: 0 };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const origin = start.current;
    if (!origin || origin.id !== event.pointerId) return;
    const moveX = event.clientX - origin.x;
    const moveY = event.clientY - origin.y;
    if (!dragging) {
      // Пока палец не сдвинулся заметно, направление не определяем.
      if (Math.max(Math.abs(moveX), Math.abs(moveY)) < DRAG_START_PX) return;
      // Вертикальное движение — это прокрутка страницы, не свайп.
      if (Math.abs(moveY) > Math.abs(moveX)) {
        start.current = null;
        return;
      }
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const dt = event.timeStamp - last.current.t;
    if (dt > 0) last.current = { x: event.clientX, t: event.timeStamp, v: (event.clientX - last.current.x) / dt };
    setDx(moveX);
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const origin = start.current;
    start.current = null;
    if (!origin || origin.id !== event.pointerId || !dragging) return;
    setDragging(false);
    const decision = decideSwipe({ dx, velocity: last.current.v, width });
    if (decision) leave(decision);
    else setDx(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const decision = decisionForKey(event.key);
    if (!decision) return;
    event.preventDefault();
    leave(decision);
  }

  const offset = leaving ? (leaving === "LIKE" ? 1.5 : -1.5) * width : dx;
  const hint = leaving ?? (Math.abs(dx) > 40 ? (dx > 0 ? "LIKE" : "SKIP") : null);

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-roledescription="карточка"
      aria-label={label}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={() => {
        start.current = null;
        setDragging(false);
        setDx(0);
      }}
      style={{ transform: `translateX(${offset}px) rotate(${dragRotation(offset, width)}deg)` }}
      className={cn(
        "relative min-h-[26rem] touch-pan-y select-none rounded-3xl border border-stone-200 bg-white p-5 shadow-md",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine-700",
        // Один transition на состояние: два класса transition перебивают друг друга, и прозрачность не анимируется.
        !dragging && !leaving && "motion-safe:transition-transform motion-safe:duration-200",
        leaving && "opacity-0 motion-safe:transition-[transform,opacity] motion-safe:duration-300 motion-safe:ease-out",
        dragging ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
    >
      {hint && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-4 z-10 rounded-full px-3 py-1 text-sm font-bold",
            hint === "LIKE" ? "left-4 bg-pine-700 text-white" : "right-4 bg-stone-700 text-white",
          )}
        >
          {hint === "LIKE" ? likeLabel : "Пропустить"}
        </span>
      )}
      {children}
    </div>
  );
}
