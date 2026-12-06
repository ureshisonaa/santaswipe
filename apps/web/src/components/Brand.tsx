import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="SantaSwipe — главная">
    <span className="brand-hat" aria-hidden="true" /><span className="brand-santa">Santa</span><span className="brand-swipe">Swipe</span><span className="brand-spark" aria-hidden="true">✦</span>
  </Link>;
}
