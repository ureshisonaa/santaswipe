export type DemoMode = "people" | "groups";

interface DemoCardBase {
  id: string;
  name: string;
  city: string;
  description: string;
  interests: readonly string[];
  color: string;
  conversation: string;
}

export interface DemoPerson extends DemoCardBase {
  kind: "person";
  age: number;
  role: string;
  gift: string;
  canShare: string;
  wantsToLearn: string;
  portrait: number;
}

export interface DemoGroup extends DemoCardBase {
  kind: "group";
  format: string;
  members: number;
  capacity: number;
  budget: string;
  symbol: string;
}

export type DemoCard = DemoPerson | DemoGroup;

// Только вымышленные данные. id намеренно не похожи на UUID из API: эти карточки
// не создают аккаунтов, приглашений, заявок и сообщений в чатах.
export const DEMO_PEOPLE: readonly DemoPerson[] = [
  {
    id: "demo-person-aliya",
    kind: "person",
    name: "Алия",
    age: 21,
    city: "Алматы",
    role: "Студентка · UX/UI-дизайн",
    description:
      "Собираю идеи в скетчбук, рисую интерфейсы и ищу людей, с которыми можно сделать маленький, но классный проект.",
    interests: ["Дизайн", "Музыка", "Кофе"],
    color: "#e9b9a5",
    portrait: 0,
    gift: "Скетчбук или необычная кружка",
    canShare: "Помогу разобрать первый макет в Figma",
    wantsToLearn: "Как превратить идею в работающий продукт",
    conversation: "Какой проект ты мечтаешь однажды запустить?",
  },
  {
    id: "demo-person-daniyar",
    kind: "person",
    name: "Данияр",
    age: 23,
    city: "Астана",
    role: "Frontend-разработчик",
    description:
      "Пишу код, играю в настолки и иногда объясняю JavaScript на примере приготовления плова. За новые знакомства без неловкости.",
    interests: ["Программирование", "Настолки", "Технологии"],
    color: "#b7ceda",
    portrait: 1,
    gift: "Настольная игра для компании",
    canShare: "Подскажу, с чего начать веб-разработку",
    wantsToLearn: "Основы продуктового дизайна",
    conversation: "Какую настолку стоит взять на первую встречу?",
  },
  {
    id: "demo-person-aigerim",
    kind: "person",
    name: "Айгерим",
    age: 24,
    city: "Шымкент",
    role: "Врач-интерн",
    description:
      "Между сменами читаю художественные книги и фотографирую город. Хочу найти компанию для спокойных прогулок и книжных разговоров.",
    interests: ["Книги", "Фотография", "Прогулки"],
    color: "#c5d1b2",
    portrait: 2,
    gift: "Книга с личной запиской",
    canShare: "Поделюсь идеями для городских фотопрогулок",
    wantsToLearn: "Снимать атмосферные портреты",
    conversation: "Какая книга осталась с тобой надолго?",
  },
  {
    id: "demo-person-timur",
    kind: "person",
    name: "Тимур",
    age: 27,
    city: "Караганда",
    role: "Инженер-конструктор",
    description:
      "Люблю собирать вещи руками, ходить в горы и разбираться, как всё устроено. Ищу единомышленников для полезных затей.",
    interests: ["Инженерия", "Походы", "Спорт"],
    color: "#d9c5a2",
    portrait: 3,
    gift: "Термокружка для путешествий",
    canShare: "Расскажу о 3D-моделировании и прототипах",
    wantsToLearn: "Снимать короткие видео о проектах",
    conversation: "Что бы ты придумал, если бы можно было собрать что угодно?",
  },
  {
    id: "demo-person-saule",
    kind: "person",
    name: "Сауле",
    age: 22,
    city: "Кызылорда",
    role: "Студентка · иностранные языки",
    description:
      "Готовлюсь к IELTS, собираю плейлисты и мечтаю о путешествии на поезде. Буду рада партнёру для разговорного английского.",
    interests: ["Языки", "Музыка", "Путешествия"],
    color: "#d4bdd7",
    portrait: 4,
    gift: "Красивый ежедневник",
    canShare: "Поделюсь способом вести словарь новых слов",
    wantsToLearn: "Увереннее говорить по-английски",
    conversation: "В какую страну ты бы поехал на месяц?",
  },
  {
    id: "demo-person-arsen",
    kind: "person",
    name: "Арсен",
    age: 29,
    city: "Алматы",
    role: "Предприниматель · небольшой стартап",
    description:
      "Строю сервис для своего города. Люблю честный обмен идеями, утренние пробежки и людей, которые умеют увлекаться.",
    interests: ["Стартапы", "Бег", "Бизнес"],
    color: "#b6d5ce",
    portrait: 5,
    gift: "Книга с неожиданными идеями",
    canShare: "Помогу сформулировать идею продукта",
    wantsToLearn: "Рассказывать о проекте просто и интересно",
    conversation: "Какую маленькую проблему вокруг тебя хочется решить?",
  },
  {
    id: "demo-person-madina",
    kind: "person",
    name: "Мадина",
    age: 26,
    city: "Астана",
    role: "Иллюстратор · фриланс",
    description:
      "Рисую истории, учусь керамике и замечаю красивые детали в обычных вещах. Хочу познакомиться с людьми из других творческих сфер.",
    interests: ["Иллюстрация", "Керамика", "Кино"],
    color: "#e8c296",
    portrait: 6,
    gift: "Набор материалов для творчества",
    canShare: "Поделюсь упражнениями для творческого разогрева",
    wantsToLearn: "Основы анимации",
    conversation: "Если бы твой год был фильмом, как бы он назывался?",
  },
  {
    id: "demo-person-bekzat",
    kind: "person",
    name: "Бекзат",
    age: 20,
    city: "Павлодар",
    role: "Студент · работает в кофейне",
    description:
      "Днём учусь, вечером варю кофе. Умею находить хороший свет для фото и хочу собрать компанию для музыкальных вечеров.",
    interests: ["Кофе", "Фотография", "Гитара"],
    color: "#c3c9e4",
    portrait: 7,
    gift: "Кофейные зёрна на пробу",
    canShare: "Расскажу про альтернативные способы заваривания",
    wantsToLearn: "Лучше играть на гитаре",
    conversation: "Какая песня напоминает тебе о хорошем дне?",
  },
  {
    id: "demo-person-dana",
    kind: "person",
    name: "Дана",
    age: 28,
    city: "Актобе",
    role: "Преподаватель",
    description:
      "Верю, что новое можно узнавать в любом возрасте. В свободное время устраиваю викторины, читаю и планирую маленькие поездки.",
    interests: ["Образование", "Квизы", "Книги"],
    color: "#cad7bb",
    portrait: 8,
    gift: "Необычная головоломка",
    canShare: "Помогу придумать интересную викторину",
    wantsToLearn: "Делать образовательные видео",
    conversation: "Какой навык ты хотел бы освоить в новом году?",
  },
  {
    id: "demo-person-ruslan",
    kind: "person",
    name: "Руслан",
    age: 25,
    city: "Усть-Каменогорск",
    role: "Маркетолог",
    description:
      "Люблю истории брендов, велопрогулки и неожиданные знакомства в дороге. Ищу людей, с которыми можно обмениваться идеями и опытом.",
    interests: ["Маркетинг", "Велосипед", "Путешествия"],
    color: "#dcbcb4",
    portrait: 9,
    gift: "Аксессуар для рабочего места",
    canShare: "Помогу найти понятную историю для проекта",
    wantsToLearn: "Монтировать небольшие ролики",
    conversation: "Какое случайное знакомство тебя однажды вдохновило?",
  },
];

export const DEMO_GROUPS: readonly DemoGroup[] = [
  {
    id: "demo-group-tech",
    kind: "group",
    name: "Код, кофе и подарки",
    city: "Алматы",
    format: "Встреча в городе",
    members: 6,
    capacity: 12,
    budget: "5 000–8 000 ₸",
    description:
      "Разработчики, дизайнеры и все, кто любит создавать. Обмениваемся подарками, показываем идеи и находим команду для пет-проекта.",
    interests: ["Программирование", "Дизайн", "Кофе"],
    symbol: "</>",
    color: "#b7ceda",
    conversation: "Какой небольшой проект вы могли бы сделать вместе?",
  },
  {
    id: "demo-group-books",
    kind: "group",
    name: "Книги под ёлкой",
    city: "Астана",
    format: "Онлайн и вживую",
    members: 5,
    capacity: 10,
    budget: "4 000–7 000 ₸",
    description:
      "Дарим книгу с запиской о том, почему она важна. Знакомимся через любимые истории и собираем список чтения на новый год.",
    interests: ["Книги", "Кино", "Разговоры"],
    symbol: "Аа",
    color: "#d9c5a2",
    conversation: "Какая книга стала бы подарком незнакомому другу?",
  },
  {
    id: "demo-group-creative",
    kind: "group",
    name: "Творческий декабрь",
    city: "Шымкент",
    format: "Встреча в городе",
    members: 7,
    capacity: 12,
    budget: "3 000–6 000 ₸",
    description:
      "Для тех, кто рисует, шьёт, фотографирует или только ищет своё увлечение. Обмениваемся вдохновением и небольшими творческими подарками.",
    interests: ["Творчество", "Иллюстрация", "Фотография"],
    symbol: "✦",
    color: "#d4bdd7",
    conversation: "Что вы хотели бы создать своими руками?",
  },
  {
    id: "demo-group-startup",
    kind: "group",
    name: "Идея на салфетке",
    city: "Алматы",
    format: "Онлайн и вживую",
    members: 4,
    capacity: 10,
    budget: "5 000–10 000 ₸",
    description:
      "Предприниматели, фрилансеры и авторы будущих проектов. Слушаем идеи друг друга, делимся опытом и дарим вещи для новых начинаний.",
    interests: ["Стартапы", "Бизнес", "Продуктивность"],
    symbol: "↗",
    color: "#b6d5ce",
    conversation: "Какое начинание вы откладывали до подходящего момента?",
  },
  {
    id: "demo-group-games",
    kind: "group",
    name: "Настолки и мандарины",
    city: "Караганда",
    format: "Встреча в городе",
    members: 8,
    capacity: 12,
    budget: "3 000–5 000 ₸",
    description:
      "Играем, смеёмся и знакомимся без неловких представлений. Каждый приносит маленький подарок и любимую настольную игру.",
    interests: ["Настолки", "Квизы", "Общение"],
    symbol: "⚄",
    color: "#e8c296",
    conversation: "Какую игру стоит попробовать всей компанией?",
  },
  {
    id: "demo-group-language",
    kind: "group",
    name: "Hello, Secret Santa!",
    city: "Кызылорда",
    format: "Онлайн",
    members: 6,
    capacity: 12,
    budget: "3 000–6 000 ₸",
    description:
      "Практикуем английский, обсуждаем планы и знакомимся с разными городами. Подарок сопровождаем маленьким письмом на изучаемом языке.",
    interests: ["Языки", "Образование", "Путешествия"],
    symbol: "Hi!",
    color: "#c3c9e4",
    conversation: "О чём было бы ваше первое письмо новому знакомому?",
  },
  {
    id: "demo-group-outdoor",
    kind: "group",
    name: "Тёплые люди, свежий воздух",
    city: "Усть-Каменогорск",
    format: "Встреча в городе",
    members: 5,
    capacity: 10,
    budget: "4 000–8 000 ₸",
    description:
      "Компания для прогулок, лёгких походов и термоса с чаем. Ищем новые маршруты и полезные мелочи для приключений.",
    interests: ["Походы", "Спорт", "Путешествия"],
    symbol: "△",
    color: "#c5d1b2",
    conversation: "Какой маршрут вы бы показали новому другу?",
  },
  {
    id: "demo-group-music",
    kind: "group",
    name: "Плейлист для своих",
    city: "Павлодар",
    format: "Онлайн и вживую",
    members: 7,
    capacity: 12,
    budget: "3 000–7 000 ₸",
    description:
      "Музыка как повод познакомиться: обмениваемся плейлистами, рассказываем о концертах и придумываем музыкальные подарки.",
    interests: ["Музыка", "Гитара", "Кино"],
    symbol: "♫",
    color: "#e9b9a5",
    conversation: "Какая песня открыла бы плейлист этой компании?",
  },
  {
    id: "demo-group-photo",
    kind: "group",
    name: "Город в объективе",
    city: "Актобе",
    format: "Встреча в городе",
    members: 4,
    capacity: 10,
    budget: "4 000–7 000 ₸",
    description:
      "Снимаем город на телефон или камеру, делимся находками и идеями. Тайный Санта подарит вещь, которая поможет заметить что-то новое.",
    interests: ["Фотография", "Прогулки", "Дизайн"],
    symbol: "◎",
    color: "#dcbcb4",
    conversation: "Какое место в городе вы видите совсем по-своему?",
  },
  {
    id: "demo-group-newyear",
    kind: "group",
    name: "Новый год — новые связи",
    city: "Весь Казахстан",
    format: "Онлайн",
    members: 9,
    capacity: 12,
    budget: "5 000–8 000 ₸",
    description:
      "Разные города и профессии, общее желание узнать друг друга. Делимся навыками, находим единомышленников и начинаем новые истории.",
    interests: ["Саморазвитие", "Общение", "Новые идеи"],
    symbol: "∞",
    color: "#cad7bb",
    conversation: "Чему вы можете научить друг друга в новом году?",
  },
];

export function demoCatalog(mode: DemoMode): readonly DemoCard[] {
  return mode === "people" ? DEMO_PEOPLE : DEMO_GROUPS;
}
