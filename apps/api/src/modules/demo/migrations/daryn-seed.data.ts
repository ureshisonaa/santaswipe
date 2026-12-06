// Сгенерировано один раз: участники Тайного Санты СШЛИ «Дарын» (Караганда).
// Пароли здесь только в виде хешей Argon2id; сами пароли хранятся вне репозитория.
// Домен daryn-krg.kz не существует, поэтому письма никому постороннему не уйдут.

export const DARYN_GROUP_ID = "01da6d16-8aac-4243-924d-9e0bb9ee702e";

export interface DarynMember {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatar: string;
  answers: Record<string, unknown>;
  ready: boolean;
  wishes: { title: string; comment: string }[];
  avoid: string;
  sizes: string;
}

/** Первый — куратор, организатор группы; дальше 52 ученика. */
export const DARYN_MEMBERS: DarynMember[] = [
  {
    "id": "71fa264b-f0a8-40f9-88e5-de8cb9c0a480",
    "email": "g.serikova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$mkk9SN1gz77/lkI/kZo1Mg$tIODfKiWOKhAle52yNYVFbmW9mjntzwECIKSg0lbwxc",
    "name": "Гульнара Серикова",
    "avatar": "star",
    "answers": {
      "displayName": "Гульнара",
      "age": "35+",
      "city": "Караганда",
      "activity": "Работаю",
      "day": "В офисе",
      "workField": "IT и технологии",
      "workFormat": "Удалённо",
      "workHobbies": [
        "Игры",
        "Кино и сериалы"
      ],
      "workComfort": [
        "Развлечения"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      }
    ],
    "avoid": "Нет",
    "sizes": "S, обувь 37"
  },
  {
    "id": "22ad2f3c-29fa-4557-a227-8182de829d5f",
    "email": "aigerim.nurlanova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$XFJxSNCW0TkEdxC6iIdn5w$oIgEru4T2msWUu6e4gGTMkIvb0z1UyYXPf8u9KqGi98",
    "name": "Айгерим Нурланова",
    "avatar": "tree",
    "answers": {
      "displayName": "Айгерим",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "IT и программирование",
      "exams": [
        "CSCA",
        "SAT"
      ],
      "studentHobbies": [
        "Другое"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Культура и искусство"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Не хочу косметику",
        "Другое"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Брелок для ключей",
        "comment": "С Карагандой или Казахстаном"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "M"
  },
  {
    "id": "9362c79e-8216-44a8-aeeb-9d85034b1931",
    "email": "daniyar.saparov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$HSFe9JnywLy0VEAr6+KcUA$Rd5XXHMcg8TphayFcIR0y7pBFbCudA9PJTz+hN2IStY",
    "name": "Данияр Сапаров",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Данияр",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "На учёбе",
      "studyField": "Медицина и биология",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Музыка",
        "Чтение"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Книги",
        "Настольные игры"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Не хочу одежду",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Плед",
        "comment": "Мягкий, любой цвет"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Нет",
    "sizes": "M"
  },
  {
    "id": "0576279d-c46c-40fb-91cf-036a76bc1297",
    "email": "aliya.zhumabekova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$9s4PNP0pfXVYKsYE3oOQZQ$WF5L5SKXemI29+Sq2K1A+b5mkt+jsjyBAvcPSY8Mps4",
    "name": "Алия Жумабекова",
    "avatar": "gift",
    "answers": {
      "displayName": "Алия",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Инженерия и технологии",
      "exams": [
        "Сейчас не готовлюсь"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Что-то для повседневной жизни"
      ],
      "giftCategories": [
        "Книги"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику",
        "Другое"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Брелок для ключей",
        "comment": "С Карагандой или Казахстаном"
      },
      {
        "title": "Кубик Рубика 4×4",
        "comment": ""
      }
    ],
    "avoid": "Нет",
    "sizes": "M, обувь 39"
  },
  {
    "id": "1f363d08-7b5b-48b5-8a66-11c2b4352c1f",
    "email": "timur.akhmetov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$uOG0bEHCHgqut5E7ieL72g$OMo/ssMwbSocn78EdsZhA6Y95Fh3eaVP0IM8n2jIS8k",
    "name": "Тимур Ахметов",
    "avatar": "bell",
    "answers": {
      "displayName": "Тимур",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Другое",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Программирование"
      ],
      "studentNeeds": [
        "Что-то для повседневной жизни",
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Одежда и аксессуары"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Нет",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Не дарите игрушки",
    "sizes": "L, обувь 42"
  },
  {
    "id": "432b340d-b3d6-43b5-b06f-7a309b2b0798",
    "email": "madina.kasymova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$8c48jpI59bxNvwJfxkNfrg$o2KeP7FkHtZD7kBCHbyhgOUatn3JrI4odzmOL8vdxhs",
    "name": "Мадина Касымова",
    "avatar": "moon",
    "answers": {
      "displayName": "Мадина",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "Медицина и биология",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Творчество"
      ],
      "studentNeeds": [
        "Хобби и творчество",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику",
        "Не хочу одежду"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Скетчбук",
        "comment": "Плотная бумага"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "S, обувь 37"
  },
  {
    "id": "aa6348df-37a0-41cc-8cb7-089c4944eb9a",
    "email": "erlan.baizhanov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$8ODVcujlHmj9kSIBdWsdjw$a4aTzBqBGhldzPiw0Gx0ZFmI/hgi6YSu9Gd5Fseq69A",
    "name": "Ерлан Байжанов",
    "avatar": "ornament",
    "answers": {
      "displayName": "Ерлан",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Инженерия и технологии",
      "exams": [
        "NUET",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Чтение",
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Спорт",
        "Книги"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Другое"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      }
    ],
    "avoid": "Нет",
    "sizes": "M, обувь 39"
  },
  {
    "id": "d66b0e63-051e-4f7a-b9a4-e58faec61f3b",
    "email": "kamila.omarova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$wOTbAQSu0FjQIeCcFZ/4ew$/gq3w0JyRsBVe7ndCOS3R2ZivJHORJ9rt8dAjJqyIUY",
    "name": "Камила Омарова",
    "avatar": "mitten",
    "answers": {
      "displayName": "Камила",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "Экономика и бизнес",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Хобби и творчество",
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Настольные игры",
        "Спорт"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу одежду"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "S, обувь 37"
  },
  {
    "id": "ef7e0ea8-512d-4bcc-a2b2-ca646a9800be",
    "email": "arman.tulegenov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$YW1C6oaqjmgHYLROdhcu6Q$1JDyygEMVStBDo//9zuLkFo/FRU/nHHFVmZZS8NIQUg",
    "name": "Арман Тулегенов",
    "avatar": "star",
    "answers": {
      "displayName": "Арман",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Искусство и дизайн",
      "exams": [
        "CSCA"
      ],
      "studentHobbies": [
        "Игры",
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": ""
  },
  {
    "id": "f121dae2-7c9a-4b5c-9b4f-07f56732ed78",
    "email": "zhanna.ismailova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$B0LXdo3n0q/NmzzkYFqxEQ$X9gm/eXcTgqV1nTy6bHyLYWAnNTJ1QsqlS0A3YrIiZw",
    "name": "Жанна Исмаилова",
    "avatar": "tree",
    "answers": {
      "displayName": "Жанна",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "На учёбе",
      "studyField": "Искусство и дизайн",
      "exams": [
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Спорт"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Другое"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Нет",
    "sizes": "S, обувь 37"
  },
  {
    "id": "1a52fe00-dda9-499f-ae68-77e620ccbfb8",
    "email": "nurlan.abenov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$QGvFYWj1OHPtae68nGETrA$zgInfGMZhwuXB/whZsGqYqGc0lzCJHp5CA96MuaO/mU",
    "name": "Нурлан Абенов",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Нурлан",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "Инженерия и технологии",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Что-то для повседневной жизни"
      ],
      "giftCategories": [
        "Канцелярия",
        "Технологии и гаджеты"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Беспроводные наушники",
        "comment": "Любые недорогие"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "S, обувь 37"
  },
  {
    "id": "8fdcaab7-8192-44ee-accc-a61edf38efed",
    "email": "dina.mukhamedzhanova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$r5tKDJvt2pjwerZFKRyMtw$kUm5V6BK439CXbiMYe6LFIToAz6T1E0vaCRl0k1C/u4",
    "name": "Дина Мухамеджанова",
    "avatar": "gift",
    "answers": {
      "displayName": "Дина",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "IT и программирование",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Другое"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Нет",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Не хочу одежду"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Набор маркеров для скетчинга",
        "comment": ""
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Нет",
    "sizes": ""
  },
  {
    "id": "6d132184-4d4a-40ed-9bde-3147ea201369",
    "email": "sanzhar.erzhanov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$rvJw1RhWoxYlZFENzaqESg$2adUEVPyl04KhF7vHwmet/vieaF4IAm+MgfOwAQpdJs",
    "name": "Санжар Ержанов",
    "avatar": "bell",
    "answers": {
      "displayName": "Санжар",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Другое",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Чтение",
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Что-то для повседневной жизни"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Канцелярия"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Нет",
    "sizes": ""
  },
  {
    "id": "f0151319-11f3-4472-a835-c1f3258a0d1a",
    "email": "asel.bekova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$ooYkPPloj1koZQICR34OQQ$k8IjMBF4DzxUF2qmqgJMYdLcaBnnMZTTPHSEEN5uGBk",
    "name": "Асель Бекова",
    "avatar": "moon",
    "answers": {
      "displayName": "Асель",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "Инженерия и технологии",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Повербанк",
        "comment": "10 000 мАч"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "M, обувь 39"
  },
  {
    "id": "02c574a4-27ab-4568-a0ab-ef0d8a9b0183",
    "email": "alikhan.smagulov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$8t9J+4wRFi3F1Y8/6UEIZw$eqD6PM/TQbN7dJ8aH3bH3knpID0QOFWr17KPhHM1o2Q",
    "name": "Алихан Смагулов",
    "avatar": "ornament",
    "answers": {
      "displayName": "Алихан",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Экономика и бизнес",
      "exams": [
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Игры"
      ],
      "studentNeeds": [
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Нет",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Другое"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      }
    ],
    "avoid": "Нет",
    "sizes": "M"
  },
  {
    "id": "ce5374b4-9e2b-45c4-9b3c-9935c917e999",
    "email": "tomiris.esenova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$LkKNMpJ52uUsB+yztQogHA$x9OjIBwIlWDptTPkvIn8um9nhIdNqAOr4Zuw2buCaWw",
    "name": "Томирис Есенова",
    "avatar": "mitten",
    "answers": {
      "displayName": "Томирис",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Гуманитарные науки",
      "exams": [
        "IELTS / TOEFL",
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Не знаю",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Пазл на 1000 деталей",
        "comment": "Пейзажи"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "M"
  },
  {
    "id": "be5f026e-3075-422a-8e43-59fde6da750f",
    "email": "islam.kenzhebaev@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$EuwfmnKBCHnf3A8sMvJ4Bg$vGOs+TTez74fonHbWimn0xMvfy9xT896RISgy0hQcHQ",
    "name": "Ислам Кенжебаев",
    "avatar": "star",
    "answers": {
      "displayName": "Ислам",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Другое",
      "exams": [
        "SAT",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Программирование"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Книги",
        "Технологии и гаджеты"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Не хочу косметику",
        "Не хочу одежду"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": ""
  },
  {
    "id": "741cd263-0476-43c3-b7c5-c9d58fc69724",
    "email": "aruzhan.sagyndykova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$i2iMxoy7/eDW6KRBlU7AiQ$7V+G6a3ESxt9H8So6jmpvM8JhTPACiSDkyMyc4ecHyI",
    "name": "Аружан Сагындыкова",
    "avatar": "tree",
    "answers": {
      "displayName": "Аружан",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Медицина и биология",
      "exams": [
        "IELTS / TOEFL",
        "SAT"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Нет ограничений"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Нет",
    "sizes": "M"
  },
  {
    "id": "7c4eaed4-3d4d-494f-9503-4980b62a77a0",
    "email": "bekzat.nurzhanov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$xPM+GMnxe7zsFjA8YBeDXQ$A8tcZ99IbFjeY4Q7ETcL3K706/FiCDLAG6FIH6n39J8",
    "name": "Бекзат Нуржанов",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Бекзат",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "Экономика и бизнес",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Нет",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      },
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": ""
  },
  {
    "id": "796800e6-2f10-4ed1-96f0-3a051a3182ee",
    "email": "dana.kim@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$B1A0+0yMqKOIpt0vXjbIPQ$fjat+Sm6u5QUeCahQQe9hXJTcGh3/ZY0EwetekRDh58",
    "name": "Дана Ким",
    "avatar": "gift",
    "answers": {
      "displayName": "Дана",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "На учёбе",
      "studyField": "IT и программирование",
      "exams": [
        "CSCA"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Культура и искусство"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Нет",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Не дарите игрушки",
    "sizes": "M"
  },
  {
    "id": "70481a0c-b35a-46cc-88e7-49f3a8b3fe25",
    "email": "maksim.li@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$wvYdeAXmloAPXSTq0Bzs0g$9ywbURsSjcOx89R6cXTOiGgjCGEWAVK4T2h6Tk/Yjm4",
    "name": "Максим Ли",
    "avatar": "bell",
    "answers": {
      "displayName": "Максим",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "Медицина и биология",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Канцелярия"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Нет",
      "giftHobbies": "Ничего особенного",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      }
    ],
    "avoid": "Не дарите игрушки",
    "sizes": "L, обувь 42"
  },
  {
    "id": "486452db-876e-4d7f-b719-bc1f92f7ed7e",
    "email": "anastasia.ivanova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$Xal2Ecq3tp7Xqz4vnjxK3A$7ZAgZMO2kYXjoK54blpvzZWzGE3Gi1UyqFObu9y+DTM",
    "name": "Анастасия Иванова",
    "avatar": "moon",
    "answers": {
      "displayName": "Анастасия",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "Гуманитарные науки",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Музыка",
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Спорт"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Нет",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "L, обувь 42"
  },
  {
    "id": "2e7d4adb-716f-4f37-a3e6-f4e109e2d050",
    "email": "dmitriy.petrov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$uHOy7CjlyXkt0cNlmSXI+w$OCzPy1DuJNQ+iSHf61m+mo6FIDR7MzEMqqgvRcBa158",
    "name": "Дмитрий Петров",
    "avatar": "ornament",
    "answers": {
      "displayName": "Дмитрий",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Гуманитарные науки",
      "exams": [
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Отдых и развлечения",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Культура и искусство"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Нет",
      "giftHobbies": "Ничего особенного",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      }
    ],
    "avoid": "Нет",
    "sizes": "L, обувь 42"
  },
  {
    "id": "a3138e9d-e3d8-4376-a264-3df8e1eb83e0",
    "email": "asem.zhaksylykova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$eCxxhUERUYReEHm2uj3H6w$WfpOqqOJc/HGzTDc12kfPn9wBExKCFDbtHfGuYT9ijU",
    "name": "Әсем Жақсылықова",
    "avatar": "mitten",
    "answers": {
      "displayName": "Әсем",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Медицина и биология",
      "exams": [
        "Университетские экзамены",
        "ЕНТ"
      ],
      "studentHobbies": [
        "Творчество",
        "Игры"
      ],
      "studentNeeds": [
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "M"
  },
  {
    "id": "1d0b2581-b974-4cf1-97fe-7ee3be74d5ff",
    "email": "nursultan.muratov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$GFzELGuk7Yo0aBIipbiPiw$ljuD2yXcWVvDaItAr+2mtfqmJNlURSFjepaLnbwEvKQ",
    "name": "Нұрсұлтан Мұратов",
    "avatar": "star",
    "answers": {
      "displayName": "Нұрсұлтан",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Экономика и бизнес",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт",
        "Другое"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Сюрпризы и необычные вещи",
        "Технологии и гаджеты"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "L, обувь 42"
  },
  {
    "id": "c4379c2a-1340-4fba-b18f-e03d1fd27e17",
    "email": "aisha.toktarova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$SD6Y3BSpEkAC9vJaDyunHg$clzo8kEMiVPY8IvJH6ScjEIVeRIyKKP8k0sOP9eZJks",
    "name": "Айша Токтарова",
    "avatar": "tree",
    "answers": {
      "displayName": "Айша",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Медицина и биология",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Музыка"
      ],
      "studentNeeds": [
        "Что-то для повседневной жизни"
      ],
      "giftCategories": [
        "Сюрпризы и необычные вещи"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Плед",
        "comment": "Мягкий, любой цвет"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "S, обувь 37"
  },
  {
    "id": "8be33e23-19cc-416d-a4e9-1013fdbea4e5",
    "email": "rauan.kairatov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$f2MmxI7COslY/4UumyNi2w$Z48h1v9YYgo33WA34z9NNGZmYwFPROwz0W7oryrbgSE",
    "name": "Рауан Кайратов",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Рауан",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "IT и программирование",
      "exams": [
        "Сейчас не готовлюсь"
      ],
      "studentHobbies": [
        "Творчество"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Еда и напитки",
        "Технологии и гаджеты"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Набор маркеров для скетчинга",
        "comment": ""
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "L, обувь 42"
  },
  {
    "id": "9ece0b69-0c4f-4205-9017-48f4ff00f777",
    "email": "karina.shaikhutdinova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$hblO4+dHiLtqOP1d0p6Esg$Lb0G+CsmvQpSnkqG5CIMVrDs/WVifhL/2rZxW95RQG4",
    "name": "Карина Шайхутдинова",
    "avatar": "gift",
    "answers": {
      "displayName": "Карина",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Экономика и бизнес",
      "exams": [
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Чтение"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Еда и напитки"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Шарф",
        "comment": "Тёмный цвет"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Не дарите игрушки",
    "sizes": "M"
  },
  {
    "id": "a5cab9ec-ffea-4962-8ee5-ef3400aecff2",
    "email": "ilyas.gabdullin@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$fCJVAZLLqCeZK7OfCMU/Bw$mDiAC6v27bvSd+XqEgDFTAJH+OMLZwIafGBwB+M+NVI",
    "name": "Ильяс Габдуллин",
    "avatar": "bell",
    "answers": {
      "displayName": "Ильяс",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "Медицина и биология",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт",
        "Программирование"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Спорт",
        "Технологии и гаджеты"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Нет",
    "sizes": ""
  },
  {
    "id": "da008c24-1036-489a-8acc-8ebf39a2bbef",
    "email": "zarina.abdrakhmanova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$SmfoiLM9sTlM93+iIeRFwg$hG0K7UwjgT+w9TGXrHLEBPsLEvwrGvW4f8zERmSuBc8",
    "name": "Зарина Абдрахманова",
    "avatar": "moon",
    "answers": {
      "displayName": "Зарина",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Инженерия и технологии",
      "exams": [
        "NUET"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Хобби и творчество"
      ],
      "giftCategories": [
        "Книги"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      }
    ],
    "avoid": "Без косметики",
    "sizes": "L, обувь 42"
  },
  {
    "id": "641cbff1-e7aa-4421-92de-01e05486872f",
    "email": "almas.temirbekov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$GBOGziv9bKVt3AVlyJKo9g$7qD6sSL6KVjYnlk1diU2ttCyyiaGuSIMlqjHdQyJYUA",
    "name": "Алмас Темирбеков",
    "avatar": "ornament",
    "answers": {
      "displayName": "Алмас",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Другое",
      "exams": [
        "SAT",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Культура и искусство"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Не знаю",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Набор маркеров для скетчинга",
        "comment": ""
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Нет",
    "sizes": ""
  },
  {
    "id": "8a8af4fa-23f9-44d1-9c03-c3e21935ed87",
    "email": "indira.satpaeva@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$bFxpkvc/OusUVOvmciTy5Q$hK9e+4fSi1au9OLwAGltX6ey8/uiowUj1XvcCMgTJKU",
    "name": "Индира Сатпаева",
    "avatar": "mitten",
    "answers": {
      "displayName": "Индира",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В офисе",
      "studyField": "Экономика и бизнес",
      "exams": [
        "CSCA"
      ],
      "studentHobbies": [
        "Музыка"
      ],
      "studentNeeds": [
        "Хобби и творчество"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Настольные игры"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      },
      {
        "title": "Набор маркеров для скетчинга",
        "comment": ""
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      }
    ],
    "avoid": "Без косметики",
    "sizes": "S, обувь 37"
  },
  {
    "id": "800cf2de-9638-4bac-ba1b-d74b44c97e16",
    "email": "erasyl.zhunusov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$CDIAJqRDqW1l5XhR9h+asg$1w+Eoaqo2pNvY2d+HbLidJJSsQiJ4MEAvufrk25WXak",
    "name": "Ерасыл Жунусов",
    "avatar": "star",
    "answers": {
      "displayName": "Ерасыл",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Инженерия и технологии",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Нет",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Не хочу одежду",
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      },
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      }
    ],
    "avoid": "Без косметики",
    "sizes": "M"
  },
  {
    "id": "5b9e434f-0235-4296-8836-8716af57f70e",
    "email": "angelina.kovaleva@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$fdnrMWQ0uGAiHpMNfsQefA$0ck07PZ+gb6GySHlTob/UahDsebWrQNtAM0fqSrGpkU",
    "name": "Ангелина Ковалёва",
    "avatar": "tree",
    "answers": {
      "displayName": "Ангелина",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "Инженерия и технологии",
      "exams": [
        "Сейчас не готовлюсь"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Нет ограничений"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Набор маркеров для скетчинга",
        "comment": ""
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "L, обувь 42"
  },
  {
    "id": "83eb7352-e504-4cae-8927-ee341461c25c",
    "email": "artem.smirnov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$tP7OPvnIV9NDLjsczwFyXA$7EHH3ncJ39dQnClq7yGM4jEFESTMyUugxYu8ZpPq3EM",
    "name": "Артём Смирнов",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Артём",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Экономика и бизнес",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Не хочу одежду",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Пазл на 1000 деталей",
        "comment": "Пейзажи"
      },
      {
        "title": "Аромасвеча",
        "comment": "Хвоя или мандарин"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": ""
  },
  {
    "id": "08c8cccb-208c-4104-9675-a1c1484b64ce",
    "email": "milana.rakhimova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$sm6cGDvRtV0eHK2Y/QhGpw$m8hpExSXM/ING4VoQSiQDS+Jio7E5QVLU4AnrWXIS3o",
    "name": "Милана Рахимова",
    "avatar": "gift",
    "answers": {
      "displayName": "Милана",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Искусство и дизайн",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "M, обувь 39"
  },
  {
    "id": "afe22576-844c-4699-b223-c4f6ef683352",
    "email": "dias.ospanov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$bJ9tXmNafpxl3TscfSm5Aw$4G64hfaWtxgvdvUAHdqWMM2DweWu/3I12LUkovNpIr0",
    "name": "Диас Оспанов",
    "avatar": "bell",
    "answers": {
      "displayName": "Диас",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Другое",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Чтение"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Книги",
        "Культура и искусство"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Нет",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу одежду"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "S, обувь 37"
  },
  {
    "id": "379272d6-938c-48c6-9daa-b4e713e99f2d",
    "email": "sabina.ermekova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$3Tog3xxDOIjpo/XQLk60sQ$ZVHwoB9McS4fdR3/aQhDjTVddzjRQ8nEIDB+gcAqKLc",
    "name": "Сабина Ермекова",
    "avatar": "moon",
    "answers": {
      "displayName": "Сабина",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Искусство и дизайн",
      "exams": [
        "Университетские экзамены",
        "ЕНТ"
      ],
      "studentHobbies": [
        "Другое",
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Хобби и творчество"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Без косметики",
    "sizes": ""
  },
  {
    "id": "92a1394c-28c6-4c71-9396-aab1d6c5e650",
    "email": "temirlan.askarov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$A0NMVnQSc6UJ35zA+omCwA$2WtnFoqDCB+2XtTn0OIJZRkmJtmZ3ef6g8u6w0oEGmA",
    "name": "Темирлан Аскаров",
    "avatar": "ornament",
    "answers": {
      "displayName": "Темирлан",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "Экономика и бизнес",
      "exams": [
        "ЕНТ",
        "NUET"
      ],
      "studentHobbies": [
        "Чтение"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Книги"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      },
      {
        "title": "Термокружка",
        "comment": "Лучше без логотипов"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "S, обувь 37"
  },
  {
    "id": "887306ef-82da-42c1-8cd5-9770df87e7d2",
    "email": "adel.kalieva@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$IAoDhZ0l4AAYCMp56HcmRA$ceW+vFPW0hNrVot8bqHC5B+7ZupsT8gu3O4cPHGd62Q",
    "name": "Адель Калиева",
    "avatar": "mitten",
    "answers": {
      "displayName": "Адель",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Экономика и бизнес",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Программирование"
      ],
      "studentNeeds": [
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Беспроводные наушники",
        "comment": "Любые недорогие"
      },
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "M"
  },
  {
    "id": "bdf01166-086f-492b-b022-2c7a51d28130",
    "email": "nurdaulet.seitkali@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$/6BJ85DGwGqsYhHeEDGaMw$X8V/LW1GEUSsrHQ0YqcTINQfFrklaZxVDH7R4dwO7wo",
    "name": "Нурдаулет Сейткали",
    "avatar": "star",
    "answers": {
      "displayName": "Нурдаулет",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "За компьютером",
      "studyField": "Медицина и биология",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Отдых и развлечения",
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Канцелярия"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Беспроводные наушники",
        "comment": "Любые недорогие"
      },
      {
        "title": "Плед",
        "comment": "Мягкий, любой цвет"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "S, обувь 37"
  },
  {
    "id": "67acb23a-f1ad-4b0b-9ad2-a3893c713852",
    "email": "amina.baitursynova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$MHRQafTpYcASrciuoR8cTQ$FnhI//t1gbT5ZIuBu1FrxfL+5s/wyG11TlmuTzTuUQo",
    "name": "Амина Байтурсынова",
    "avatar": "tree",
    "answers": {
      "displayName": "Амина",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "IT и программирование",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Спорт",
        "Культура и искусство"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Не хочу одежду",
        "Другое"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      }
    ],
    "avoid": "Без орехов — аллергия",
    "sizes": "M, обувь 39"
  },
  {
    "id": "5944a20f-ba25-4ac6-b4cb-dd35d0bf86ca",
    "email": "abylai.zhaksybekov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$g73AbhSVJX89NndUjrt+NQ$6+uUDSPC9doqqbd0aPTl+Ymh1Zy+CZ5rEQTYT5eT2dk",
    "name": "Абылай Жаксыбеков",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Абылай",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Инженерия и технологии",
      "exams": [
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Плед",
        "comment": "Мягкий, любой цвет"
      }
    ],
    "avoid": "Нет",
    "sizes": "L, обувь 42"
  },
  {
    "id": "7a0c42e8-9b76-45ec-b724-485e4ebb0841",
    "email": "viktoria.kim@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$IpYHK5bNzgd8SRuxcg+fiw$5zhoRnsW3iIzHzh0f1tWAlO+s6vuP8q8711t+GYhO7Q",
    "name": "Виктория Ким",
    "avatar": "gift",
    "answers": {
      "displayName": "Виктория",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Искусство и дизайн",
      "exams": [
        "Сейчас не готовлюсь"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Настольные игры"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Нет",
      "giftHobbies": "Не знаю",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Скетчбук",
        "comment": "Плотная бумага"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "L, обувь 42"
  },
  {
    "id": "cde3c90b-feb6-4ab5-befd-7d178a6157aa",
    "email": "rinat.khasenov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$ypX8IY+j57Fw7btBRQBwWQ$HcYudjenNhBXi+q9r4KeEZGp+0/av05WrT8gDngCQTI",
    "name": "Ринат Хасенов",
    "avatar": "bell",
    "answers": {
      "displayName": "Ринат",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "На учёбе",
      "studyField": "IT и программирование",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Спорт",
        "Книги"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Не хочу косметику"
      ]
    },
    "ready": false,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "L, обувь 42"
  },
  {
    "id": "a3ca8d9d-b876-4a4f-a063-51447e196c89",
    "email": "aiym.talgatova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$JDCkwbl5jYNyH97BypJm5w$+VarTzTT0mRy2IzY0+iPv/QfifOQivnU1/4Y9Dfjrlo",
    "name": "Айым Талгатова",
    "avatar": "moon",
    "answers": {
      "displayName": "Айым",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Инженерия и технологии",
      "exams": [
        "SAT"
      ],
      "studentHobbies": [
        "Спорт",
        "Другое"
      ],
      "studentNeeds": [
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Спорт",
        "Книги"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Кубик Рубика 4×4",
        "comment": ""
      },
      {
        "title": "Повербанк",
        "comment": "10 000 мАч"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "M"
  },
  {
    "id": "e627840e-7a83-4386-a8be-9a8f64ce1c0d",
    "email": "miras.ibraev@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$9KbPO0mh1+j9TSFM087R4Q$oFwBMrwBBERoUJaPFHBxxi3WRGoUV1GORbYJc6zrm00",
    "name": "Мирас Ибраев",
    "avatar": "ornament",
    "answers": {
      "displayName": "Мирас",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Инженерия и технологии",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Музыка",
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары",
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Книги"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      }
    ],
    "avoid": "Нет",
    "sizes": ""
  },
  {
    "id": "4efe0b16-86df-400d-8c24-8bf264d061eb",
    "email": "zhansaya.kuanysheva@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$KTy5oid44u2ovLcw5KXLqQ$NMqTEreWhHUZQFQ3KcZeExvB5Ccn3k6LIwhm1qudLvw",
    "name": "Жансая Куанышева",
    "avatar": "mitten",
    "answers": {
      "displayName": "Жансая",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "IT и программирование",
      "exams": [
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт"
      ],
      "studentNeeds": [
        "Что-то для повседневной жизни"
      ],
      "giftCategories": [
        "Еда и напитки",
        "Технологии и гаджеты"
      ],
      "giftStyle": "Неожиданный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Нормально",
      "giftRestrictions": [
        "Не хочу косметику",
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Кубик Рубика 4×4",
        "comment": ""
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Не дарите игрушки",
    "sizes": "S, обувь 37"
  },
  {
    "id": "97d0746e-646c-408e-b60a-09437b4e2a1b",
    "email": "ansar.bolatov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$gp41DzY5F/eSQY+Q5gx8ng$bZeow4shSBi9SM+dRlIBlCZN+ddx0FkiLuf1Goi7bM0",
    "name": "Ансар Болатов",
    "avatar": "star",
    "answers": {
      "displayName": "Ансар",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Медицина и биология",
      "exams": [
        "Сейчас не готовлюсь"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Техника и аксессуары"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Одежда и аксессуары"
      ],
      "giftStyle": "Эстетичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Кубик Рубика 4×4",
        "comment": ""
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Брелок для ключей",
        "comment": "С Карагандой или Казахстаном"
      }
    ],
    "avoid": "Ничего с запахом",
    "sizes": "S, обувь 37"
  },
  {
    "id": "106b321e-b614-442e-92c6-838eca9fca7c",
    "email": "yasmina.nigmatullina@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$4uSwNvbag5nTl1KAjh18Vw$I/7Fk74P2EzY4b43+m+yntCESalyBQa0rwnJAtBAVpA",
    "name": "Ясмина Нигматуллина",
    "avatar": "tree",
    "answers": {
      "displayName": "Ясмина",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "Дома",
      "studyField": "Искусство и дизайн",
      "exams": [
        "ЕНТ",
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Технологии и гаджеты",
        "Культура и искусство"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Не знаю",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Шоколад ручной работы",
        "comment": "Без орехов"
      },
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "M, обувь 39"
  },
  {
    "id": "b1fd011c-39cf-4223-8c6a-1d276d896457",
    "email": "ernazar.tleubaev@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$9pBLqdXxIsOpE7KAQkcSSQ$1Frbbr7u+kw6GiswgLby5LTgq9czUHqBxRFDmT8sX6w",
    "name": "Ерназар Тлеубаев",
    "avatar": "snowflake",
    "answers": {
      "displayName": "Ерназар",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В творческой деятельности",
      "studyField": "Искусство и дизайн",
      "exams": [
        "IELTS / TOEFL",
        "ЕНТ"
      ],
      "studentHobbies": [
        "Спорт",
        "Другое"
      ],
      "studentNeeds": [
        "Хобби и творчество"
      ],
      "giftCategories": [
        "Технологии и гаджеты"
      ],
      "giftStyle": "Забавный",
      "giftDislikes": "Не знаю",
      "giftHobbies": "Ничего особенного",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Аллергии или пищевые ограничения"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": "M, обувь 39"
  },
  {
    "id": "01de8044-8954-4cf5-bc5f-1b130b907c8f",
    "email": "symbat.amanzholova@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$hsJea6m0QftTTmJZ9ABZ8A$9sGfcfnPKM4mvv4hs99EIYKbsAp5TcnOVaWeG3FjUJI",
    "name": "Сымбат Аманжолова",
    "avatar": "gift",
    "answers": {
      "displayName": "Сымбат",
      "age": "16–18",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Медицина и биология",
      "exams": [
        "SAT",
        "NUET"
      ],
      "studentHobbies": [
        "Игры"
      ],
      "studentNeeds": [
        "Отдых и развлечения"
      ],
      "giftCategories": [
        "Одежда и аксессуары",
        "Спорт"
      ],
      "giftStyle": "Практичный",
      "giftDislikes": "Ничего особенного",
      "giftHobbies": "Ничего особенного",
      "handmade": "Очень люблю",
      "giftRestrictions": [
        "Не хочу одежду",
        "Не хочу косметику"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Настольная игра «Имаджинариум»",
        "comment": "Можно дополнение"
      },
      {
        "title": "Книга «Абай жолы»",
        "comment": "На русском или казахском"
      },
      {
        "title": "Тёплые носки с орнаментом",
        "comment": "Размер 37–40"
      }
    ],
    "avoid": "Только не сладкое",
    "sizes": ""
  },
  {
    "id": "ce81917b-1678-4447-b10b-0154c0bd3838",
    "email": "danial.utepov@daryn-krg.kz",
    "passwordHash": "$argon2id$v=19$m=19456,t=2,p=1$wj4oOWepn7J27R7kSgIbMg$ZGwLPO/QW0Q3NNvLqlteez+2GzKNwTFGpsppeGrINQg",
    "name": "Даниал Утепов",
    "avatar": "bell",
    "answers": {
      "displayName": "Даниал",
      "age": "До 15",
      "city": "Караганда",
      "activity": "Учусь в школе",
      "day": "В движении / на улице",
      "studyField": "Искусство и дизайн",
      "exams": [
        "IELTS / TOEFL"
      ],
      "studentHobbies": [
        "Спорт",
        "Игры"
      ],
      "studentNeeds": [
        "Вещи для учёбы"
      ],
      "giftCategories": [
        "Книги",
        "Спорт"
      ],
      "giftStyle": "Персонализированный",
      "giftDislikes": "Нет",
      "giftHobbies": "Нет",
      "handmade": "Предпочитаю покупные",
      "giftRestrictions": [
        "Нет ограничений"
      ]
    },
    "ready": true,
    "wishes": [
      {
        "title": "Блокнот в клетку A5",
        "comment": "Твёрдая обложка"
      }
    ],
    "avoid": "Нет",
    "sizes": "M, обувь 39"
  }
];
