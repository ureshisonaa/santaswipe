// Флаги расширений. Читаются при сборке: NEXT_PUBLIC_* Next.js подставляет в
// клиентский код. Выключенная функция не показывает ни пунктов меню, ни
// экранов, поэтому незаконченный P1 не мешает сдаче P0.

function flag(value: string | undefined): boolean {
  return value === "1" || value === "true";
}

export const features = {
  groupDiscovery: flag(process.env.NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY),
} as const;
