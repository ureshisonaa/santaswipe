/** Адреса из вставленного текста или CSV: всё, что похоже на почту, без дублей. */
export function parseEmails(text: string): string[] {
  const found = text.toLowerCase().match(/[^\s,;"'<>()]+@[^\s,;"'<>()]+\.[a-z]{2,}/g) ?? [];
  return [...new Set(found)];
}
