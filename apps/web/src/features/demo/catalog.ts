export type DemoMode = "people" | "groups";

/** Демолента пока только для Караганды: показываем её тем, кто указал этот город в анкете. */
export const DEMO_CITY = "Караганда";

/** Реальное место города; фото с Wikimedia Commons, подпись автора обязательна по лицензии. */
export interface DemoPlace {
  name: string;
  photo: string;
  credit: string;
  source: string;
}

interface DemoCardBase {
  id: string;
  name: string;
  description: string;
  interests: readonly string[];
  color: string;
  place: DemoPlace;
}

export interface DemoPerson extends DemoCardBase {
  kind: "person";
  /** Группа, в которой человек участвует: мэтч ведёт в неё. */
  groupId: string;
  age: number;
  role: string;
  gift: string;
  canShare: string;
  wantsToLearn: string;
}

export interface DemoGroup extends DemoCardBase {
  kind: "group";
  format: string;
  members: number;
  capacity: number;
  budget: string;
}

export type DemoCard = DemoPerson | DemoGroup;

// Только вымышленные данные. id намеренно не похожи на UUID из API: эти карточки
// не создают аккаунтов, приглашений, заявок и сообщений в чатах.
export const DEMO_PEOPLE: readonly DemoPerson[] = [
  {
    id: "demo-person-aliya",
    kind: "person",
    groupId: "demo-group-tech",
    name: "Алия",
    age: 21,
    role: "Студентка · UX/UI-дизайн",
    description:
      "Собираю идеи в скетчбук, рисую интерфейсы и ищу людей, с которыми можно сделать маленький, но классный проект.",
    interests: ["Дизайн", "Музыка", "Кофе"],
    color: "#e9b9a5",
    gift: "Скетчбук или необычная кружка",
    canShare: "Помогу разобрать первый макет в Figma",
    wantsToLearn: "Как превратить идею в работающий продукт",
    place: {
      name: "Собор Девы Марии Фатимской",
      photo: "/demo/places/person-aliya.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D0%A1%D0%BE%D0%B1%D0%BE%D1%80_%D0%9F%D1%80%D0%B5%D1%81%D0%B2%D1%8F%D1%82%D0%BE%D0%B9_%D0%94%D0%B5%D0%B2%D1%8B_%D0%9C%D0%B0%D1%80%D0%B8%D0%B8_%D0%A4%D0%B0%D1%82%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B9.jpg",
    },
  },
  {
    id: "demo-person-daniyar",
    kind: "person",
    groupId: "demo-group-games",
    name: "Данияр",
    age: 23,
    role: "Frontend-разработчик",
    description:
      "Пишу код, играю в настолки и иногда объясняю JavaScript на примере приготовления плова. За новые знакомства без неловкости.",
    interests: ["Программирование", "Настолки", "Технологии"],
    color: "#b7ceda",
    gift: "Настольная игра для компании",
    canShare: "Подскажу, с чего начать веб-разработку",
    wantsToLearn: "Основы продуктового дизайна",
    place: {
      name: "ТРЦ City Mall",
      photo: "/demo/places/person-daniyar.jpg",
      credit: "Dmitry Rozhkov · CC BY-SA 3.0",
      source: "https://commons.wikimedia.org/wiki/File:City_Mall_-_panoramio.jpg",
    },
  },
  {
    id: "demo-person-aigerim",
    kind: "person",
    groupId: "demo-group-books",
    name: "Айгерим",
    age: 24,
    role: "Врач-интерн",
    description:
      "Между сменами читаю художественные книги и фотографирую город. Хочу найти компанию для спокойных прогулок и книжных разговоров.",
    interests: ["Книги", "Фотография", "Прогулки"],
    color: "#c5d1b2",
    gift: "Книга с личной запиской",
    canShare: "Поделюсь идеями для городских фотопрогулок",
    wantsToLearn: "Снимать атмосферные портреты",
    place: {
      name: "Большое озеро в Центральном парке",
      photo: "/demo/places/person-aigerim.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D1%80%D1%8B%D0%B1%D0%B0%D0%BA_%D0%B2_%D0%A6%D0%9F%D0%9A%D0%B8%D0%9E_(2).jpg",
    },
  },
  {
    id: "demo-person-timur",
    kind: "person",
    groupId: "demo-group-outdoor",
    name: "Тимур",
    age: 27,
    role: "Инженер-конструктор",
    description:
      "Люблю собирать вещи руками, выбираться в Каркаралы и разбираться, как всё устроено. Ищу единомышленников для полезных затей.",
    interests: ["Инженерия", "Походы", "Спорт"],
    color: "#d9c5a2",
    gift: "Термокружка для путешествий",
    canShare: "Расскажу о 3D-моделировании и прототипах",
    wantsToLearn: "Снимать короткие видео о проектах",
    place: {
      name: "Стадион «Шахтёр»",
      photo: "/demo/places/person-timur.jpg",
      credit: "Satkangulov · CC BY-SA 3.0",
      source: "https://commons.wikimedia.org/wiki/File:Shakhtyor_Stadium.JPG",
    },
  },
  {
    id: "demo-person-saule",
    kind: "person",
    groupId: "demo-group-language",
    name: "Сауле",
    age: 22,
    role: "Студентка · иностранные языки",
    description:
      "Готовлюсь к IELTS, собираю плейлисты и мечтаю о путешествии на поезде. Буду рада партнёру для разговорного английского.",
    interests: ["Языки", "Музыка", "Путешествия"],
    color: "#d4bdd7",
    gift: "Красивый ежедневник",
    canShare: "Поделюсь способом вести словарь новых слов",
    wantsToLearn: "Увереннее говорить по-английски",
    place: {
      name: "Свято-Введенский собор",
      photo: "/demo/places/person-saule.jpg",
      credit: "Айвик · CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B2%D1%8F%D1%82%D0%BE-%D0%92%D0%B2%D0%B5%D0%B4%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%81%D0%BE%D0%B1%D0%BE%D1%80._%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B00.JPG",
    },
  },
  {
    id: "demo-person-arsen",
    kind: "person",
    groupId: "demo-group-startup",
    name: "Арсен",
    age: 29,
    role: "Предприниматель · небольшой стартап",
    description:
      "Строю сервис для своего города. Люблю честный обмен идеями, утренние пробежки и людей, которые умеют увлекаться.",
    interests: ["Стартапы", "Бег", "Бизнес"],
    color: "#b6d5ce",
    gift: "Книга с неожиданными идеями",
    canShare: "Помогу сформулировать идею продукта",
    wantsToLearn: "Рассказывать о проекте просто и интересно",
    place: {
      name: "Теннисный центр",
      photo: "/demo/places/person-arsen.jpg",
      credit: "Kaiyr · CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%A2%D0%B5%D0%BD%D0%BD%D0%B8%D1%81%D0%BD%D1%8B%D0%B9_%D1%86%D0%B5%D0%BD%D1%82%D1%80_%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0.jpg",
    },
  },
  {
    id: "demo-person-madina",
    kind: "person",
    groupId: "demo-group-creative",
    name: "Мадина",
    age: 26,
    role: "Иллюстратор · фриланс",
    description:
      "Рисую истории, учусь керамике и замечаю красивые детали в обычных вещах. Хочу познакомиться с людьми из других творческих сфер.",
    interests: ["Иллюстрация", "Керамика", "Кино"],
    color: "#e8c296",
    gift: "Набор материалов для творчества",
    canShare: "Поделюсь упражнениями для творческого разогрева",
    wantsToLearn: "Основы анимации",
    place: {
      name: "Карагандинский цирк",
      photo: "/demo/places/person-madina.jpg",
      credit: "Dmitry Rozhkov · CC BY-SA 3.0",
      source: "https://commons.wikimedia.org/wiki/File:%D0%A6%D0%B8%D1%80%D0%BA_-_panoramio.jpg",
    },
  },
  {
    id: "demo-person-bekzat",
    kind: "person",
    groupId: "demo-group-music",
    name: "Бекзат",
    age: 20,
    role: "Студент · работает в кофейне",
    description:
      "Днём учусь, вечером варю кофе. Умею находить хороший свет для фото и хочу собрать компанию для музыкальных вечеров.",
    interests: ["Кофе", "Фотография", "Гитара"],
    color: "#c3c9e4",
    gift: "Кофейные зёрна на пробу",
    canShare: "Расскажу про альтернативные способы заваривания",
    wantsToLearn: "Лучше играть на гитаре",
    place: {
      name: "Кинотеатр имени Ленина",
      photo: "/demo/places/person-bekzat.jpg",
      credit: "Wassily · CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B8%D0%BD%D0%BE%D1%82%D0%B5%D0%B0%D1%82%D1%80_%D0%9B%D0%B5%D0%BD%D0%B8%D0%BD%D0%B0.JPG",
    },
  },
  {
    id: "demo-person-dana",
    kind: "person",
    groupId: "demo-group-newyear",
    name: "Дана",
    age: 28,
    role: "Преподаватель",
    description:
      "Верю, что новое можно узнавать в любом возрасте. В свободное время устраиваю викторины, читаю и планирую маленькие поездки.",
    interests: ["Образование", "Квизы", "Книги"],
    color: "#cad7bb",
    gift: "Необычная головоломка",
    canShare: "Помогу придумать интересную викторину",
    wantsToLearn: "Делать образовательные видео",
    place: {
      name: "Детская железная дорога",
      photo: "/demo/places/person-dana.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D0%B4%D0%B5%D1%82%D1%81%D0%BA%D0%B0%D1%8F_%D0%96%D0%94_(1).jpg",
    },
  },
  {
    id: "demo-person-ruslan",
    kind: "person",
    groupId: "demo-group-photo",
    name: "Руслан",
    age: 25,
    role: "Маркетолог",
    description:
      "Люблю истории брендов, велопрогулки и неожиданные знакомства в дороге. Ищу людей, с которыми можно обмениваться идеями и опытом.",
    interests: ["Маркетинг", "Велосипед", "Путешествия"],
    color: "#dcbcb4",
    gift: "Аксессуар для рабочего места",
    canShare: "Помогу найти понятную историю для проекта",
    wantsToLearn: "Монтировать небольшие ролики",
    place: {
      name: "Дворец спорта имени Абдирова",
      photo: "/demo/places/person-ruslan.jpg",
      credit: "Dmitry Rozhkov · CC BY-SA 3.0",
      source: "https://commons.wikimedia.org/wiki/File:Dvorec_Sporta_im._Nurkena_Abdirova_-_panoramio.jpg",
    },
  },
];

export const DEMO_GROUPS: readonly DemoGroup[] = [
  {
    id: "demo-group-tech",
    kind: "group",
    name: "Код, кофе и подарки",
    format: "Встреча в городе",
    members: 6,
    capacity: 12,
    budget: "5 000–8 000 ₸",
    description:
      "Разработчики, дизайнеры и все, кто любит создавать. Обмениваемся подарками, показываем идеи и находим команду для пет-проекта.",
    interests: ["Программирование", "Дизайн", "Кофе"],
    color: "#b7ceda",
    place: {
      name: "Технический университет",
      photo: "/demo/places/group-tech.jpg",
      credit: "Василий Фрезе · CC BY-SA 3.0",
      source: "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%93%D0%A2%D0%A3.JPG",
    },
  },
  {
    id: "demo-group-books",
    kind: "group",
    name: "Книги под ёлкой",
    format: "Онлайн и вживую",
    members: 5,
    capacity: 10,
    budget: "4 000–7 000 ₸",
    description:
      "Дарим книгу с запиской о том, почему она важна. Знакомимся через любимые истории и собираем список чтения на новый год.",
    interests: ["Книги", "Кино", "Разговоры"],
    color: "#d9c5a2",
    place: {
      name: "Библиотека имени Гоголя",
      photo: "/demo/places/group-books.jpg",
      credit: "Библиотека им. Н. В. Гоголя города Караганды · общественное достояние",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%91%D0%B8%D0%B1%D0%BB%D0%B8%D0%BE%D1%82%D0%B5%D0%BA%D0%B0_%D0%B8%D0%BC._%D0%9D._%D0%92._%D0%93%D0%BE%D0%B3%D0%BE%D0%BB%D1%8F_%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%B0_%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D1%8B.jpg",
    },
  },
  {
    id: "demo-group-creative",
    kind: "group",
    name: "Творческий декабрь",
    format: "Встреча в городе",
    members: 7,
    capacity: 12,
    budget: "3 000–6 000 ₸",
    description:
      "Для тех, кто рисует, шьёт, фотографирует или только ищет своё увлечение. Обмениваемся вдохновением и небольшими творческими подарками.",
    interests: ["Творчество", "Иллюстрация", "Фотография"],
    color: "#d4bdd7",
    place: {
      name: "Фонтан у Дворца горняков",
      photo: "/demo/places/group-creative.jpg",
      credit: "Grin1372Go · CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%93._%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0._%D0%9F%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82_%D0%91-%D0%96%D0%B8%D1%80%D0%B0%D1%83._%D0%A4%D0%BE%D0%BD%D1%82%D0%B0%D0%BD_%D0%BF%D0%B5%D1%80%D0%B5%D0%B4_%D0%94%D0%9A_%D0%93%D0%BE%D1%80%D0%BD%D1%8F%D0%BA%D0%BE%D0%B2._%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D0%B1%D0%B8%D0%B1%D0%BB%D0%B8%D0%BE%D1%82%D0%B5%D0%BA%D1%83_%D0%B8%D0%BC._%D0%90%D0%B1%D0%B0%D1%8F..jpg",
    },
  },
  {
    id: "demo-group-startup",
    kind: "group",
    name: "Идея на салфетке",
    format: "Онлайн и вживую",
    members: 4,
    capacity: 10,
    budget: "5 000–10 000 ₸",
    description:
      "Предприниматели, фрилансеры и авторы будущих проектов. Слушаем идеи друг друга, делимся опытом и дарим вещи для новых начинаний.",
    interests: ["Стартапы", "Бизнес", "Продуктивность"],
    color: "#b6d5ce",
    place: {
      name: "Проспект Бухар-Жырау",
      photo: "/demo/places/group-startup.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82_%D0%91%D1%83%D1%85%D0%B0%D1%80-%D0%96%D1%8B%D1%80%D0%B0%D1%83_%D1%81%D0%B2%D0%B5%D1%80%D1%85%D1%83.jpg",
    },
  },
  {
    id: "demo-group-games",
    kind: "group",
    name: "Настолки и мандарины",
    format: "Встреча в городе",
    members: 8,
    capacity: 12,
    budget: "3 000–5 000 ₸",
    description:
      "Играем, смеёмся и знакомимся без неловких представлений. Каждый приносит маленький подарок и любимую настольную игру.",
    interests: ["Настолки", "Квизы", "Общение"],
    color: "#e8c296",
    place: {
      name: "Площадь у Дома быта",
      photo: "/demo/places/group-games.jpg",
      credit: "Wassily · CC BY-SA 3.0",
      source: "https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC_%D0%B1%D1%8B%D1%82%D0%B0.JPG",
    },
  },
  {
    id: "demo-group-language",
    kind: "group",
    name: "Hello, Secret Santa!",
    format: "Онлайн и вживую",
    members: 6,
    capacity: 12,
    budget: "3 000–6 000 ₸",
    description:
      "Практикуем английский, обсуждаем планы и знакомимся с разными городами. Подарок сопровождаем маленьким письмом на изучаемом языке.",
    interests: ["Языки", "Образование", "Путешествия"],
    color: "#c3c9e4",
    place: {
      name: "Медицинский университет",
      photo: "/demo/places/group-language.jpg",
      credit: "Меридианец · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D0%9C%D0%B5%D0%B4%D0%B8%D1%86%D0%B8%D0%BD%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%A3%D0%BD%D0%B8%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82%D0%B0_%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D1%8B.jpg",
    },
  },
  {
    id: "demo-group-outdoor",
    kind: "group",
    name: "Тёплые люди, свежий воздух",
    format: "Встреча в городе",
    members: 5,
    capacity: 10,
    budget: "4 000–8 000 ₸",
    description:
      "Компания для прогулок, лёгких походов и термоса с чаем. Ищем новые маршруты и полезные мелочи для приключений.",
    interests: ["Походы", "Спорт", "Путешествия"],
    color: "#c5d1b2",
    place: {
      name: "Центральный парк",
      photo: "/demo/places/group-outdoor.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D0%A6%D0%9F%D0%9A%D0%B8%D0%9E_%D1%81%D0%B2%D0%B5%D1%80%D1%85%D1%83.jpg",
    },
  },
  {
    id: "demo-group-music",
    kind: "group",
    name: "Плейлист для своих",
    format: "Онлайн и вживую",
    members: 7,
    capacity: 12,
    budget: "3 000–7 000 ₸",
    description:
      "Музыка как повод познакомиться: обмениваемся плейлистами, рассказываем о концертах и придумываем музыкальные подарки.",
    interests: ["Музыка", "Гитара", "Кино"],
    color: "#e9b9a5",
    place: {
      name: "Областной драмтеатр",
      photo: "/demo/places/group-music.jpg",
      credit: "Wassily · CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9E%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D0%BD%D0%BE%D0%B9%D0%A2%D0%B5%D0%B0%D1%82%D1%80_%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0.JPG",
    },
  },
  {
    id: "demo-group-photo",
    kind: "group",
    name: "Город в объективе",
    format: "Встреча в городе",
    members: 4,
    capacity: 10,
    budget: "4 000–7 000 ₸",
    description:
      "Снимаем город на телефон или камеру, делимся находками и идеями. Тайный Санта подарит вещь, которая поможет заметить что-то новое.",
    interests: ["Фотография", "Прогулки", "Дизайн"],
    color: "#dcbcb4",
    place: {
      name: "Железнодорожный вокзал",
      photo: "/demo/places/group-photo.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D0%B2%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB_%D1%81%D0%B2%D0%B5%D1%80%D1%85%D1%83.jpg",
    },
  },
  {
    id: "demo-group-newyear",
    kind: "group",
    name: "Новый год — новые связи",
    format: "Онлайн и вживую",
    members: 9,
    capacity: 12,
    budget: "5 000–8 000 ₸",
    description:
      "Разные города и профессии, общее желание узнать друг друга. Делимся навыками, находим единомышленников и начинаем новые истории.",
    interests: ["Саморазвитие", "Общение", "Новые идеи"],
    color: "#cad7bb",
    place: {
      name: "Этнопарк",
      photo: "/demo/places/group-newyear.jpg",
      credit: "Nikolai Bulykin · CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0,_%D1%8D%D1%82%D0%BD%D0%BE%D0%BF%D0%B0%D1%80%D0%BA_%D1%81%D0%B2%D0%B5%D1%80%D1%85%D1%83.jpg",
    },
  },
];

export function demoCatalog(mode: DemoMode): readonly DemoCard[] {
  return mode === "people" ? DEMO_PEOPLE : DEMO_GROUPS;
}

/** Группа, в которую ведёт мэтч: сама группа или та, где участвует человек. */
export function matchGroup(card: DemoCard): DemoGroup {
  if (card.kind === "group") return card;
  const group = DEMO_GROUPS.find((entry) => entry.id === card.groupId);
  if (!group) throw new Error(`Демогруппа ${card.groupId} не найдена`);
  return group;
}
