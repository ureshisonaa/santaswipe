import { DARYN_EVENT, membersLabel } from "./content";

export function DarynEventCard() {
  return (
    <section
      aria-labelledby="daryn-event-title"
      className="rounded-2xl border border-berry-200 bg-berry-50 p-4 shadow-sm sm:p-5"
    >
      <p className="text-xs font-bold tracking-wide text-berry-700 uppercase">Событие · {DARYN_EVENT.place}</p>
      <h2 id="daryn-event-title" className="mt-1 text-lg font-bold text-stone-900">
        {DARYN_EVENT.title}
      </h2>
      <p className="mt-1 text-sm text-stone-700">{DARYN_EVENT.description}</p>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-xs text-stone-500">Участники</dt>
          <dd className="font-semibold text-stone-900">{membersLabel(DARYN_EVENT.members)}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Вручение</dt>
          <dd className="font-semibold text-stone-900">{DARYN_EVENT.giftDate}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Бюджет</dt>
          <dd className="font-semibold text-stone-900">{DARYN_EVENT.budget}</dd>
        </div>
      </dl>
    </section>
  );
}
