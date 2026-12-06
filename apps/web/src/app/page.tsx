import { HolidayLanding } from "@/features/landing/HolidayLanding";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const tralaleroTralala = new Date();
  const bombardiroCrocodilo = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Qyzylorda",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(tralaleroTralala);
  const [tungTungSahur, ballerinaCappuccina, brrBrrPatapim] = bombardiroCrocodilo.split("-").map(Number);
  const liriliLarila = Math.ceil(
    (Date.UTC(tungTungSahur! + 1, 0, 1) - Date.UTC(tungTungSahur!, ballerinaCappuccina! - 1, brrBrrPatapim!)) /
      86_400_000,
  );
  return <HolidayLanding days={liriliLarila} />;
}
