"use client";

import { cn } from "@/lib/cn";

interface ChipsPickerProps<T extends string> {
  legend: string;
  options: { id: T; name: string }[];
  value: T[];
  onChange: (value: T[]) => void;
  /** Сколько можно выбрать; лишние варианты блокируются. */
  max?: number;
  required?: boolean;
  hint?: string;
  error?: string;
}

/**
 * Выбор нескольких значений «чипами». Внутри обычные чекбоксы: Tab, пробел и
 * скринридер работают без дополнительного кода.
 */
export function ChipsPicker<T extends string>({
  legend,
  options,
  value,
  onChange,
  max,
  required,
  hint,
  error,
}: ChipsPickerProps<T>) {
  const selected = new Set(value);
  const full = max !== undefined && value.length >= max;

  function toggle(id: T) {
    onChange(selected.has(id) ? value.filter((v) => v !== id) : [...value, id]);
  }

  return (
    <fieldset aria-invalid={Boolean(error)}>
      <legend className="mb-2 text-sm font-medium text-stone-800">
        {legend}
        {required && (
          <span className="text-berry-700" aria-hidden>
            {" "}*
          </span>
        )}
        {max !== undefined && (
          <span className="font-normal text-stone-500">
            {" "}
            · {value.length} из {max}
          </span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = selected.has(option.id);
          const disabled = !checked && full;
          return (
            <label
              key={option.id}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pine-700",
                checked
                  ? "border-pine-700 bg-pine-700 font-medium text-white"
                  : "border-stone-300 bg-white text-stone-800 hover:border-pine-700",
                disabled && "cursor-not-allowed opacity-50 hover:border-stone-300",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(option.id)}
              />
              {option.name}
            </label>
          );
        })}
      </div>
      {hint && <p className="mt-2 text-sm text-stone-600">{hint}</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm text-berry-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
