import type { DiscoverableGroup } from "@/lib/api/contract";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { FORMAT_LABELS } from "@/features/questionnaire/labels";

/**
 * Карточка открытой группы. По ТЗ первым делом — общие интересы и чем группа
 * займётся, а не люди: участников и их профили лента не показывает.
 */
export function GroupCard({ group }: { group: DiscoverableGroup }) {
  const shared = new Set(group.sharedInterestIds);
  const interests = [...group.interests].sort((a, b) => Number(shared.has(b.id)) - Number(shared.has(a.id)));
  const placesLeft = Math.max(0, group.capacity - group.memberCount);

  return (
    <div className="flex h-full flex-col gap-3">
      <div>
        <h2 className="text-xl font-bold text-stone-900">{group.name}</h2>
        <p className="text-sm text-stone-600">
          {[group.city?.name, FORMAT_LABELS[group.format]].filter(Boolean).join(" · ")}
        </p>
      </div>

      {shared.size > 0 && (
        <p className="text-sm font-medium text-pine-800">
          {shared.size} {plural(shared.size, ["общий интерес", "общих интереса", "общих интересов"])}
        </p>
      )}

      <ul className="flex flex-wrap gap-1.5" aria-label="Интересы группы">
        {interests.map((interest) => (
          <li
            key={interest.id}
            className={
              shared.has(interest.id)
                ? "rounded-full bg-pine-700 px-3 py-1 text-sm font-medium text-white"
                : "rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-700"
            }
          >
            {interest.name}
            {shared.has(interest.id) && <span className="sr-only"> (общий)</span>}
          </li>
        ))}
      </ul>

      {group.description && (
        <p className="line-clamp-5 whitespace-pre-line text-stone-800">{group.description}</p>
      )}

      <dl className="mt-auto grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-stone-100 pt-3 text-sm">
        <dt className="text-stone-600">Бюджет подарка</dt>
        <dd className="font-medium">{formatMoney(group.budgetMinor, group.currency)}</dd>
        <dt className="text-stone-600">Вручение</dt>
        <dd>{formatDate(group.giftAt, group.timezone)}</dd>
        <dt className="text-stone-600">Места</dt>
        <dd>
          {group.memberCount} из {group.capacity}
          {placesLeft > 0 && placesLeft <= 2 && (
            <span className="text-berry-700">
               · осталось {placesLeft}
            </span>
          )}
        </dd>
      </dl>
    </div>
  );
}
