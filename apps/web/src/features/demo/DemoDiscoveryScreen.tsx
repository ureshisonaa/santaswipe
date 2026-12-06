"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { EmptyState, Loading } from "@/components/States";
import { useMe } from "@/features/auth/api";
import { SwipeableCard, type SwipeableCardHandle } from "@/features/discovery/SwipeableCard";
import type { SwipeDecision } from "@/lib/api/contract";
import {
  DEMO_CITY,
  demoCatalog,
  matchGroup,
  type DemoCard,
  type DemoGroup,
  type DemoMode,
  type DemoPlace,
} from "./catalog";
import { applyDemoDecision, emptyDemoSession, restoreDemoSession, type DemoSession } from "./session";

function PlacePhoto({ place, label }: { place: DemoPlace; label?: string }) {
  return (
    <figure className="demo-card-art">
      <Image src={place.photo} alt="" fill sizes="(max-width: 600px) 100vw, 460px" draggable={false} />
      {label && <span className="demo-fixture-label">{label}</span>}
      <figcaption className="demo-place-caption">
        <span>{place.name}</span>
        {/* Подпись автора и лицензии обязательна для фото с Wikimedia Commons. */}
        <a href={place.source} target="_blank" rel="noreferrer" onPointerDown={(event) => event.stopPropagation()}>
          Фото: {place.credit}
        </a>
      </figcaption>
    </figure>
  );
}

function DemoCardContent({ card }: { card: DemoCard }) {
  return (
    <>
      <PlacePhoto place={card.place} label={card.kind === "person" ? "Вымышленный профиль" : "Тестовая группа"} />
      <div className="demo-card-body">
        <p className="demo-location">
          {DEMO_CITY} · {card.kind === "person" ? `Любимое место — ${card.place.name}` : card.format}
        </p>
        <h2 aria-label={card.kind === "person" ? `${card.name}, ${card.age}` : card.name}>
          {card.name}
          {card.kind === "person" ? <span>, {card.age}</span> : null}
        </h2>
        {card.kind === "person" && <p className="demo-role">{card.role}</p>}
        <ul className="demo-interest-tags" aria-label="Интересы">
          {card.interests.map((interest) => (
            <li key={interest}>{interest}</li>
          ))}
        </ul>
        <p className="demo-bio">{card.description}</p>
        {card.kind === "person" ? (
          <div className="demo-share">
            <span>Могу поделиться</span>
            <p>{card.canShare}</p>
            <span>Хочу узнать</span>
            <p>{card.wantsToLearn}</p>
            <span>Участвует в группе</span>
            <p>«{matchGroup(card).name}»</p>
          </div>
        ) : (
          <GroupFacts group={card} />
        )}
        {card.kind === "person" && (
          <p className="demo-gift-wish">
            <span aria-hidden="true">♧</span> Порадовал бы подарок: {card.gift}
          </p>
        )}
      </div>
    </>
  );
}

function GroupFacts({ group }: { group: DemoGroup }) {
  return (
    <dl className="demo-group-facts">
      <div>
        <dt>Где встречаемся</dt>
        <dd>{group.place.name}</dd>
      </div>
      <div>
        <dt>Компания</dt>
        <dd>
          {group.members} из {group.capacity}
        </dd>
      </div>
      <div>
        <dt>Подарок</dt>
        <dd>{group.budget}</dd>
      </div>
    </dl>
  );
}

function MatchResult({
  card,
  likes,
  onReplay,
  onOther,
}: {
  card: DemoCard;
  likes: number;
  onReplay: () => void;
  onOther: () => void;
}) {
  const group = matchGroup(card);
  const dialog = useRef<HTMLDialogElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  return (
    <>
      <div className="demo-result">
        <span className="demo-result-icon" aria-hidden="true">
          ♡
        </span>
        <p className="demo-eyebrow">Все 10 карточек просмотрены</p>
        <h2 ref={resultHeading} tabIndex={-1}>
          Твой демомэтч
        </h2>
        <p className="demo-result-name">Группа «{group.name}»</p>
        <p>
          {card.kind === "person" ? `Там тебя ждёт ${card.name}. ` : ""}
          {likes > 0
            ? "Случайная карточка из тех, что тебе понравились."
            : "Ты пропустил все карточки — показываем случайный пример совпадения."}
        </p>
        <div className="demo-match-group">
          <PlacePhoto place={group.place} />
          <GroupFacts group={group} />
        </div>
        <div className="demo-result-actions">
          <Button onClick={onOther}>{card.kind === "person" ? "Посмотреть группы" : "Познакомиться с людьми"}</Button>
          <Button variant="secondary" onClick={onReplay}>
            Пройти ещё раз
          </Button>
        </div>
        <p className="demo-result-note">Демонстрация механики. Профили и группы вымышлены.</p>
      </div>
      <dialog
        ref={dialog}
        className="demo-match-dialog"
        aria-labelledby="demo-match-title"
        onClose={() => resultHeading.current?.focus()}
      >
        <div className="demo-match-top" style={{ backgroundColor: card.color }}>
          <span aria-hidden="true">✧ ♡ ✧</span>
          <p>Случайный демомэтч</p>
          <h2 id="demo-match-title">Это мэтч!</h2>
        </div>
        <div className="demo-match-body">
          <h3>Группа «{group.name}»</h3>
          <p>
            {DEMO_CITY} · {group.place.name}
            {card.kind === "person" && (
              <>
                <br />
                Там тебя ждёт {card.name}
              </>
            )}
          </p>
          <p>
            Один подарок — новое знакомство.
            <br />
            Одно знакомство — новые возможности.
          </p>
          <Button className="w-full" onClick={() => dialog.current?.close()}>
            Посмотреть совпадение
          </Button>
          <span>Тестовый сценарий: совпадение выбрано случайно.</span>
        </div>
      </dialog>
    </>
  );
}

export function DemoDiscoveryScreen() {
  const me = useMe();
  if (!me.data) return <Loading />;
  const city = me.data.onboarding?.answers.city;
  if (city !== DEMO_CITY) {
    return (
      <EmptyState title={city ? `В городе ${city} пока нет демокарточек` : "Укажите город в анкете"}>
        Мы показываем людей и группы только из вашего города. Сейчас демолента работает в Караганде.
      </EmptyState>
    );
  }
  return <DemoSessionScreen key={me.data.id} userId={me.data.id} />;
}

// localStorage бывает недоступен (приватный режим, запрет cookie) — тогда прогресс живёт до закрытия страницы.
function readStoredSession(key: string): { session: DemoSession; persistent: boolean } {
  try {
    return { session: restoreDemoSession(localStorage.getItem(key)), persistent: true };
  } catch {
    return { session: emptyDemoSession(), persistent: false };
  }
}

// Экран монтируется только на клиенте (после загрузки useMe), поэтому localStorage читаем сразу.
function DemoSessionScreen({ userId }: { userId: string }) {
  const storageKey = `santaswipe:discovery-demo:v1:${userId}`;
  const [stored] = useState(() => readStoredSession(storageKey));
  const [session, setSession] = useState(stored.session);
  const [persistent, setPersistent] = useState(stored.persistent);
  const [announcement, setAnnouncement] = useState("");
  const swipeCard = useRef<SwipeableCardHandle>(null);
  const mode = session.activeMode;

  function save(next: DemoSession) {
    setSession(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setPersistent(false);
    }
  }

  const catalog = demoCatalog(mode);
  const deck = session[mode];
  const top = catalog.find((card) => !deck.decisions.some((entry) => entry.id === card.id));
  const match = catalog.find((card) => card.id === deck.matchId);
  const likedCards = catalog.filter((card) =>
    deck.decisions.some((entry) => entry.id === card.id && entry.decision === "LIKE"),
  );

  function decide(id: string, decision: SwipeDecision) {
    // Решение считаем в обработчике, а не в updater: StrictMode вызывает updater дважды, и мэтч бы разошёлся.
    save(applyDemoDecision(session, mode, id, decision));
    const name = catalog.find((card) => card.id === id)?.name;
    setAnnouncement(decision === "LIKE" ? `${name}: нравится.` : `${name}: пропущено.`);
  }
  function changeMode(next: DemoMode) {
    save({ ...session, activeMode: next });
    setAnnouncement("");
  }
  function replay() {
    save({ ...session, [mode]: emptyDemoSession()[mode] });
    setAnnouncement("Начинаем новую историю.");
  }

  return (
    <div className="demo-discovery">
      <header className="demo-screen-header">
        <div>
          <p className="demo-eyebrow">Больше, чем просто подарки</p>
          <h1>
            Найди своих людей<span aria-hidden="true">✦</span>
          </h1>
          <p>Новые знакомства. Полезные связи. Неожиданные возможности.</p>
        </div>
        <span className="demo-mode-badge">Деморежим</span>
      </header>
      <div className="demo-intro">
        <span aria-hidden="true">✧</span>
        <p>
          10 вымышленных людей и 10 тестовых групп Караганды. Свайпай, выбирай то, что нравится, — в конце каждой ленты
          тебя ждёт случайный демомэтч.
        </p>
      </div>
      <div className="demo-tabs" aria-label="Выбор ленты">
        <button type="button" aria-pressed={mode === "people"} onClick={() => changeMode("people")}>
          Люди <span>10</span>
        </button>
        <button type="button" aria-pressed={mode === "groups"} onClick={() => changeMode("groups")}>
          Группы <span>10</span>
        </button>
      </div>
      <div className="demo-layout">
        <section
          className="demo-deck-column"
          aria-label={mode === "people" ? "Лента тестовых людей" : "Лента тестовых групп"}
        >
          <div className="demo-deck-progress">
            <span>{match ? "История началась" : `Карточка ${deck.decisions.length + 1} из ${catalog.length}`}</span>
            <span>Нравится: {likedCards.length}</span>
          </div>
          <div
            className="demo-progress-track"
            role="progressbar"
            aria-label="Просмотр карточек"
            aria-valuenow={deck.decisions.length}
            aria-valuemin={0}
            aria-valuemax={catalog.length}
          >
            <span style={{ width: `${(deck.decisions.length / catalog.length) * 100}%` }} />
          </div>
          {match ? (
            <MatchResult
              key={`${mode}:${match.id}`}
              card={match}
              likes={likedCards.length}
              onReplay={replay}
              onOther={() => changeMode(mode === "people" ? "groups" : "people")}
            />
          ) : top ? (
            <>
              <div className="demo-card-stack">
                <div className="demo-card-shadow" aria-hidden="true" />
                <SwipeableCard
                  ref={swipeCard}
                  key={top.id}
                  label={`${top.name}. ${mode === "people" ? "Тестовый профиль" : "Тестовая группа"}`}
                  likeLabel="Нравится"
                  className="demo-swipe-card"
                  onDecide={(decision) => decide(top.id, decision)}
                >
                  <DemoCardContent card={top} />
                </SwipeableCard>
              </div>
              <div className="demo-swipe-buttons">
                <button type="button" aria-label="Пропустить карточку" onClick={() => swipeCard.current?.swipe("SKIP")}>
                  <span aria-hidden="true">×</span>Пропустить
                </button>
                <button type="button" aria-label="Карточка нравится" onClick={() => swipeCard.current?.swipe("LIKE")}>
                  <span aria-hidden="true">♡</span>Нравится
                </button>
              </div>
              <p className="demo-swipe-help">
                Влево — пропустить · Вправо — нравится
                <br />
                Можно использовать кнопки или стрелки на клавиатуре.
              </p>
            </>
          ) : null}
          <p className="sr-only" role="status" aria-live="polite">
            {announcement}
          </p>
          {!persistent && (
            <p className="demo-storage-note" role="status">
              В этом браузере прогресс доступен до закрытия страницы.
            </p>
          )}
        </section>
        <aside className="demo-aside">
          <section>
            <p className="demo-eyebrow">Твоя история</p>
            <h2>Подарок — только начало.</h2>
            <p>За каждым увлечением может стоять будущий друг, единомышленник или партнёр по интересному проекту.</p>
            <ol className="demo-route">
              <li>
                <span>✓</span>
                <div>
                  <strong>Ты рассказал о себе</strong>
                  <p>Теперь можно узнать других.</p>
                </div>
              </li>
              <li>
                <span>{match ? "✓" : "♡"}</span>
                <div>
                  <strong>Найди то, что близко</strong>
                  <p>{deck.decisions.length} из 10 карточек просмотрено.</p>
                </div>
              </li>
              <li>
                <span>{match ? "✓" : "✧"}</span>
                <div>
                  <strong>Открой новую возможность</strong>
                  <p>Случайный демомэтч в финале.</p>
                </div>
              </li>
            </ol>
          </section>
          <section className="demo-likes">
            <h2>
              Тебе понравились <span>{likedCards.length}</span>
            </h2>
            {likedCards.length ? (
              <ul>
                {likedCards.map((card) => (
                  <li key={card.id}>
                    <span style={{ backgroundColor: card.color }} aria-hidden="true">
                      {card.name.charAt(0)}
                    </span>
                    <div>
                      <strong>{card.name}</strong>
                      <p>{card.place.name}</p>
                    </div>
                    <i aria-hidden="true">♡</i>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Свайпни вправо — и карточка появится здесь.</p>
            )}
          </section>
          <Link href="/groups" className="demo-real-groups">
            Создать свою настоящую группу
          </Link>
        </aside>
      </div>
    </div>
  );
}
