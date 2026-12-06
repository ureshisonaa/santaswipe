import { Brand } from "@/components/Brand";
import { SITE_MESSAGES } from "./content";

/** Закреплённая ветка от SantaSwipe: видна всем, ответить в неё нельзя. */
export function SiteMessages() {
  return (
    <section aria-label="Сообщения от SantaSwipe" className="mb-6 rounded-2xl border border-stone-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <Brand compact />
        <span className="text-xs text-stone-500">Сообщения сайта</span>
      </div>
      <ul className="flex flex-col gap-2">
        {SITE_MESSAGES.map((message) => (
          <li
            key={message}
            className="max-w-prose rounded-2xl rounded-tl-sm bg-pine-50 px-3 py-2 text-sm text-stone-800"
          >
            {message}
          </li>
        ))}
      </ul>
    </section>
  );
}
