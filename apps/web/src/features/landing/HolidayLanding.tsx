"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Brand } from "@/components/Brand";
import { useMe } from "@/features/auth/api";

const gifts = [
  {
    title: "Кружка «Снежинка»",
    description: "Керамика, 350 мл. Для чая с мандаринами.",
    price: "от 6 000 ₸",
    category: "Для дома",
    kind: "mug",
  },
  {
    title: "Блокнот для больших идей",
    description: "Чистые страницы. Для планов, которые сбудутся.",
    price: "от 3 500 ₸",
    category: "Для вдохновения",
    kind: "book",
  },
  {
    title: "Тёплые зимние носки",
    description: "Уютная пара для долгих праздничных вечеров.",
    price: "от 2 500 ₸",
    category: "Для уюта",
    kind: "sock",
  },
];

function GiftArt({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 420 270" className="gift-art" fill="none" aria-hidden="true">
      {kind === "mug" ? (
        <>
          <path
            d="M173 57c-13-20 15-24 0-47m42 45c-14-20 15-24 0-47m42 45c-14-20 15-24 0-47"
            stroke="#FFF6E7"
            opacity=".8"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M274 103h26c63 0 61 95-1 95h-18" stroke="#FFF6E7" strokeWidth="17" />
          <path d="M133 99q0-22 24-22h109q24 0 24 22v126q0 20-24 20H157q-24 0-24-20Z" fill="#FFF6E7" />
          <path d="M133 125h157v26H133Z" fill="#061E43" />
          <path d="m211 166 7 16 18 2-14 12 4 18-15-9-16 9 4-18-14-12 19-2Z" fill="#E6BA59" />
          <path d="M143 231q60 10 135 0" stroke="#E9DCCA" strokeWidth="3" />
        </>
      ) : kind === "book" ? (
        <>
          <rect x="132" y="40" width="160" height="205" rx="15" fill="#FFF6E7" transform="rotate(8 212 142)" />
          <rect x="120" y="30" width="160" height="205" rx="15" fill="#0B315B" transform="rotate(-6 200 132)" />
          <path d="m196 75 12 29 31 3-24 20 8 31-27-16-27 16 8-31-24-20 31-3Z" fill="#E6BA59" />
          <path d="m153 182 87-8m-84 25 70-6" stroke="#FFF6E7" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="m161 30 78 10-16 116 60 34c36 25 7 66-28 49l-94-47c-14-8-20-22-17-39Z" fill="#FFF6E7" />
          <path d="m158 30 82 11-6 43-82-11Z" fill="#0B315B" />
          <path d="m154 129 73 10m-78 15 74 10" stroke="#D0081B" strokeWidth="10" />
          <path d="m168 87 8 9-9 9-8-9Z" fill="#E6BA59" />
        </>
      )}
    </svg>
  );
}

function Ornaments() {
  return (
    <div className="holiday-ornaments" aria-hidden="true">
      {["gold", "red", "cream", "gold", "red", "gold", "cream", "red"].map((color, i) => (
        <span key={i} className={`ornament ornament-${color} ornament-${i}`}>
          <i />
        </span>
      ))}
    </div>
  );
}

export function HolidayLanding({ days }: { days: number }) {
  const me = useMe({ allowAnonymous: true });
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState(0);
  const [notice, setNotice] = useState("");
  const start = useRef<number | null>(null);
  const gift = gifts[index % gifts.length]!;
  const destination = me.data ? "/demo" : "/register";
  function swipe(save: boolean) {
    if (save) setLiked((count) => count + 1);
    setIndex((current) => current + 1);
    setNotice(save ? "Нравится! Создай свой список и добавляй настоящие желания." : "Показываем следующую идею.");
  }
  return (
    <>
      <div className="holiday-home">
        <header className="holiday-header">
          <Brand />
          <nav aria-label="Меню сайта">
            <a href="#philosophy">Философия</a>
            <a href="#questions">Вопросы</a>
            {me.data ? (
              <Link href="/demo" className="holiday-button">
                Знакомства
              </Link>
            ) : (
              <>
                <Link href="/login">Войти</Link>
                <Link href="/register" className="holiday-button">
                  Регистрация
                </Link>
              </>
            )}
          </nav>
        </header>
        <main className="holiday-hero">
          <section className="hero-copy">
            <p className="countdown-note">
              <span aria-hidden="true">◯</span> до Нового года — {days}{" "}
              {days % 10 === 1 && days % 100 !== 11
                ? "день"
                : days % 10 >= 2 && days % 10 <= 4 && (days % 100 < 12 || days % 100 > 14)
                  ? "дня"
                  : "дней"}
            </p>
            <h1>
              Больше, чем
              <br />
              просто <span>подарки.</span>
            </h1>
            <p className="hero-description">
              Новые знакомства. Полезные связи.
              <br className="wide-break" /> Неожиданные возможности.
            </p>
            <p className="hero-story">
              Один подарок — новое знакомство.
              <br />
              Одно знакомство — новые возможности.
            </p>
            <div className="hero-actions">
              <Link className="holiday-button" href={destination}>
                Начать свою историю
              </Link>
              <Link className="holiday-text-link" href="/demo">
                Попробовать знакомства
              </Link>
            </div>
            <div className="hero-benefits">
              <span>
                <i aria-hidden="true">♡</i> Свои люди
              </span>
              <span>
                <i aria-hidden="true">✧</i> Общие интересы
              </span>
              <span>
                <i aria-hidden="true">✦</i> Новые возможности
              </span>
            </div>
          </section>
          <section className="hero-showcase" aria-label="Попробуйте пример карточки подарка">
            <Ornaments />
            <div className="gift-back-card" aria-hidden="true">
              <span />
            </div>
            <article
              className="gift-card"
              key={index}
              tabIndex={0}
              aria-label={`${gift.title}. Стрелка вправо — нравится, влево — дальше.`}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  swipe(e.key === "ArrowRight");
                }
              }}
              onPointerDown={(e) => {
                start.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerUp={(e) => {
                const distance = start.current === null ? 0 : e.clientX - start.current;
                start.current = null;
                if (Math.abs(distance) > 65) swipe(distance > 0);
              }}
              onPointerCancel={() => {
                start.current = null;
              }}
            >
              <div className="gift-card-image">
                <span className="gift-category">{gift.category}</span>
                <GiftArt kind={gift.kind} />
                <span className="gift-sticker">В СПИСОК</span>
                <span className="card-snowflake" aria-hidden="true">
                  ❄
                </span>
              </div>
              <div className="gift-card-info">
                <h2>{gift.title}</h2>
                <p>{gift.description}</p>
                <div>
                  <strong>{gift.price}</strong>
                  <span>пример</span>
                </div>
              </div>
            </article>
            <div className="santa-stamp" aria-hidden="true">
              <div>🎅</div>
              <span>ПОЧТА САНТЫ</span>
            </div>
            <div className="swipe-controls">
              <div>
                <button type="button" aria-label="Следующий подарок" onClick={() => swipe(false)}>
                  ×
                </button>
                <span>Дальше</span>
              </div>
              <div>
                <button type="button" aria-label="Подарок нравится" className="like-button" onClick={() => swipe(true)}>
                  ♡
                </button>
                <span>В список{liked > 0 ? ` · ${liked}` : ""}</span>
              </div>
              <p aria-hidden="true">← или свайпните</p>
            </div>
            <p className="swipe-notice" aria-live="polite">
              {notice || "Попробуй: смахни карточку или нажми кнопку"}
            </p>
          </section>
        </main>
        <svg className="snow-drift" viewBox="0 0 1600 65" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 32C110-10 140 47 270 20S440 46 580 23 720 0 870 32s212 1 340-16 180 39 390-14v63H0Z"
            fill="#FFF7EA"
          />
        </svg>
      </div>
      <section className="holiday-philosophy" id="philosophy">
        <p className="holiday-eyebrow">Наша философия</p>
        <h2>
          Один подарок —<br />
          <span>новое знакомство.</span>
        </h2>
        <p>
          Это не просто игра в Тайного Санту. Это возможность познакомиться с людьми, найти единомышленников, обменяться
          идеями и завести знакомства, которые могут изменить твоё будущее.
        </p>
        <blockquote>Одно знакомство — новые возможности.</blockquote>
        <p className="philosophy-invitation">Создай профиль и начни свою историю.</p>
        <Link href={destination} className="holiday-button">
          {me.data ? "Найти своих людей" : "Создать профиль"}
        </Link>
      </section>
      <section className="holiday-how" id="how-it-works">
        <p className="holiday-eyebrow">От первого свайпа к новой истории</p>
        <h2>Познакомиться проще, чем кажется.</h2>
        <div className="how-grid">
          <article>
            <span aria-hidden="true">✧</span>
            <h3>Расскажи о себе</h3>
            <p>Несколько вопросов про твой день, интересы и маленькие радости.</p>
          </article>
          <article>
            <span aria-hidden="true">♡</span>
            <h3>Найди своих людей</h3>
            <p>Свайпай карточки людей и групп. В деморежиме можно попробовать всё на тестовых примерах.</p>
          </article>
          <article>
            <span aria-hidden="true">❋</span>
            <h3>Начни новую историю</h3>
            <p>Новые знакомства, обмен идеями и Тайный Санта как повод стать ближе.</p>
          </article>
        </div>
        <Link href="/demo" className="holiday-button">
          Попробовать 20 демокарточек
        </Link>
      </section>
      <section className="holiday-faq" id="questions">
        <h2>Если остались вопросы</h2>
        <details>
          <summary>Как работает Тайный Санта?</summary>
          <p>
            Создайте группу, задайте бюджет и даты, пригласите минимум трёх участников. После жеребьёвки каждый узнает,
            кому дарит подарок.
          </p>
        </details>
        <details>
          <summary>Кто увидит мою анкету?</summary>
          <p>
            Имя видно участникам ваших групп, остальные ответы анкеты — только вам. Желания в группе увидит ваш Тайный
            Санта после жеребьёвки.
          </p>
        </details>
        <details>
          <summary>Можно изменить ответы позже?</summary>
          <p>Да. Откройте профиль и нажмите «Изменить ответы». Списки желаний также можно редактировать.</p>
        </details>
      </section>
      <footer className="holiday-footer">
        <Brand compact />
        <span>Создано, чтобы радовать друг друга.</span>
        <span>С теплом, SantaSwipe ✦</span>
      </footer>
    </>
  );
}
