"use client";

import { Avatar, avatarLabel } from "@/components/Avatar";
import { AVATAR_PRESET_IDS, type AvatarPresetId } from "@/lib/api/contract";
import { cn } from "@/lib/cn";

interface AvatarPickerProps {
  value: AvatarPresetId;
  onChange: (value: AvatarPresetId) => void;
}

export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-stone-800">Аватар</legend>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        {AVATAR_PRESET_IDS.map((id) => {
          const selected = id === value;
          return (
            <label
              key={id}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1 rounded-xl p-2 text-xs text-stone-700",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine-700",
                selected ? "bg-pine-50 ring-2 ring-pine-700" : "hover:bg-stone-100",
              )}
            >
              <input
                type="radio"
                name="avatarPreset"
                value={id}
                checked={selected}
                onChange={() => onChange(id)}
                className="sr-only"
              />
              <Avatar preset={id} size="lg" />
              {avatarLabel(id)}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
