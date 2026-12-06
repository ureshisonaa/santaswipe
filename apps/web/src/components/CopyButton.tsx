"use client";

import { useEffect, useState } from "react";
import { Button } from "./Button";

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      // Clipboard API недоступен без HTTPS и в некоторых встроенных браузерах.
      setState("failed");
    }
  }

  return (
    <Button variant="secondary" onClick={copy}>
      <span aria-live="polite">
        {state === "copied" ? "Скопировано" : state === "failed" ? "Не получилось, скопируйте вручную" : label}
      </span>
    </Button>
  );
}
