import { HolidayLanding } from "@/features/landing/HolidayLanding";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const now = new Date();
  const local = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const [year, month, day] = local.split("-").map(Number);
  const days = Math.ceil((Date.UTC(year! + 1, 0, 1) - Date.UTC(year!, month! - 1, day!)) / 86_400_000);
  return <HolidayLanding days={days} />;
}
