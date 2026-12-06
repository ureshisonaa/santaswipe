import type { ReactNode } from "react";
import type { AvatarPresetId } from "@/lib/api/contract";
import { cn } from "@/lib/cn";

interface Preset {
  label: string;
  background: string;
  draw: ReactNode;
}

const PRESETS: Record<AvatarPresetId, Preset> = {
  star: {
    label: "Звезда",
    background: "#a3231a",
    draw: <polygon points="12,2.8 14.8,8.7 21.2,9.4 16.4,13.8 17.8,20.2 12,16.9 6.2,20.2 7.6,13.8 2.8,9.4 9.2,8.7" />,
  },
  tree: {
    label: "Ёлка",
    background: "#1f5136",
    draw: <path d="M12 3l5 7h-2.5l4 6h-5v4h-3v-4h-5l4-6H7z" />,
  },
  snowflake: {
    label: "Снежинка",
    background: "#2f5f8a",
    draw: (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
        <path d="M10 4.6l2 1.6 2-1.6M10 19.4l2-1.6 2 1.6" />
      </g>
    ),
  },
  gift: {
    label: "Подарок",
    background: "#7a4b12",
    draw: (
      <g>
        <rect x="4" y="11" width="16" height="9" rx="1" />
        <rect x="3" y="7.5" width="18" height="3.5" rx="1" />
        <rect x="11" y="7.5" width="2" height="12.5" fill="#7a4b12" />
        <path d="M12 7.5c-1.5-3-5-3.6-5-1.6 0 1.2 2 1.6 5 1.6zm0 0c1.5-3 5-3.6 5-1.6 0 1.2-2 1.6-5 1.6z" />
      </g>
    ),
  },
  bell: {
    label: "Колокольчик",
    background: "#8a6d00",
    draw: (
      <path d="M12 3a1.5 1.5 0 0 1 1.5 1.5v.7A6 6 0 0 1 18 11v4l2 2.5H4L6 15v-4a6 6 0 0 1 4.5-5.8v-.7A1.5 1.5 0 0 1 12 3zm-2.2 16h4.4a2.2 2.2 0 0 1-4.4 0z" />
    ),
  },
  moon: {
    label: "Месяц",
    background: "#3b3f73",
    draw: <path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6 7 7 0 0 1-5-13.6z" />,
  },
  ornament: {
    label: "Шар",
    background: "#6b2d5c",
    draw: (
      <g>
        <rect x="10" y="4" width="4" height="3" rx="0.8" />
        <circle cx="12" cy="14" r="6.5" />
      </g>
    ),
  },
  mitten: {
    label: "Варежка",
    background: "#b04a2a",
    draw: (
      <g>
        <path d="M8 4h5a4 4 0 0 1 4 4v3l1.6-1.2a1.8 1.8 0 0 1 2.2 2.8L17 16.5V18H8z" />
        <rect x="7.5" y="18.8" width="10" height="2.4" rx="0.8" />
      </g>
    ),
  },
};

export function avatarLabel(id: AvatarPresetId): string {
  return PRESETS[id]?.label ?? "Аватар";
}

interface AvatarProps {
  preset: AvatarPresetId | null;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Подпись для скринридера. Без неё аватар считается декоративным. */
  label?: string;
}

const sizes = { sm: "size-8", md: "size-11", lg: "size-16" };

/** preset=null — анонимный Санта: никаких признаков реального человека. */
export function Avatar({ preset, size = "md", className, label }: AvatarProps) {
  const data = preset ? PRESETS[preset] : null;
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full text-white", sizes[size], className)}
      style={{ backgroundColor: data?.background ?? "#57534e" }}
    >
      <svg viewBox="0 0 24 24" className="size-3/5" fill="currentColor" aria-hidden>
        {data ? data.draw : <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="700">?</text>}
      </svg>
    </span>
  );
}
