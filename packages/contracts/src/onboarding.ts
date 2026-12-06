import { z } from "zod";

export const AGE_RANGES = ["До 15", "16–18", "19–22", "23–27", "28–35", "35+"] as const;
// Те же города, что в справочнике cities: по городу подбираются люди и группы рядом.
export const HOME_CITIES = [
  "Алматы",
  "Астана",
  "Шымкент",
  "Караганда",
  "Актобе",
  "Павлодар",
  "Усть-Каменогорск",
  "Атырау",
  "Семей",
  "Костанай",
] as const;
export const ACTIVITIES = [
  "Учусь в школе",
  "Учусь в колледже",
  "Учусь в университете",
  "Работаю",
  "Работаю и учусь",
  "Предприниматель / фрилансер",
  "Другое",
] as const;
const DAY = [
  "За компьютером",
  "На учёбе",
  "В офисе",
  "В движении / на улице",
  "Дома",
  "В творческой деятельности",
] as const;
const STUDY = [
  "IT и программирование",
  "Медицина и биология",
  "Инженерия и технологии",
  "Экономика и бизнес",
  "Гуманитарные науки",
  "Искусство и дизайн",
  "Другое",
] as const;
const EXAMS = [
  "ЕНТ",
  "IELTS / TOEFL",
  "SAT",
  "CSCA",
  "NUET",
  "Университетские экзамены",
  "Сейчас не готовлюсь",
] as const;
const STUDENT_HOBBIES = [
  "Спорт",
  "Игры",
  "Чтение",
  "Музыка",
  "Программирование",
  "Творчество",
  "Путешествия",
  "Другое",
] as const;
const STUDENT_NEEDS = [
  "Вещи для учёбы",
  "Техника и аксессуары",
  "Отдых и развлечения",
  "Хобби и творчество",
  "Что-то для повседневной жизни",
] as const;
const WORK = [
  "IT и технологии",
  "Медицина",
  "Образование",
  "Бизнес и финансы",
  "Инженерия",
  "Маркетинг и дизайн",
  "Государственный сектор",
  "Сфера услуг",
  "Другое",
] as const;
const WORK_FORMAT = ["Офис", "Удалённо", "Гибридный", "Разъездная работа"] as const;
const WORK_HOBBIES = [
  "Спорт",
  "Игры",
  "Чтение",
  "Кино и сериалы",
  "Путешествия",
  "Саморазвитие",
  "Встречи с друзьями",
] as const;
const WORK_COMFORT = [
  "Аксессуары для рабочего места",
  "Кофе / чай",
  "Гаджеты",
  "Комфортные вещи",
  "Развлечения",
  "Что-то неожиданное",
] as const;
const BUSINESS = ["IT / стартапы", "Бизнес", "Креативные индустрии", "Консалтинг", "Образование", "Другое"] as const;
const BUSINESS_INTERESTS = [
  "Новые технологии",
  "Нетворкинг",
  "Путешествия",
  "Продуктивность",
  "Творчество",
  "Инвестиции и бизнес",
] as const;
const BUSINESS_INSPIRATION = [
  "Полезный гаджет",
  "Книга",
  "Необычный аксессуар",
  "Вещь для рабочего пространства",
  "Впечатление или мероприятие",
] as const;
const TRACKS = ["Учёба", "Работа", "Предпринимательство и фриланс"] as const;
const GIFT_CATEGORIES = [
  "Технологии и гаджеты",
  "Книги",
  "Спорт",
  "Культура и искусство",
  "Еда и напитки",
  "Одежда и аксессуары",
  "Настольные игры",
  "Канцелярия",
  "Декор",
  "Сюрпризы и необычные вещи",
] as const;
const GIFT_STYLES = ["Практичный", "Забавный", "Эстетичный", "Персонализированный", "Неожиданный"] as const;
const HANDMADE = ["Очень люблю", "Нормально", "Предпочитаю покупные"] as const;
const RESTRICTIONS = [
  "Аллергии или пищевые ограничения",
  "Не хочу косметику",
  "Не хочу одежду",
  "Другое",
  "Нет ограничений",
] as const;
const multiple = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .array(z.enum(values))
    .max(values.length)
    .refine((v) => new Set(v).size === v.length, "Выберите разные варианты");

export const onboardingAnswersSchema = z
  .object({
    displayName: z.string().trim().min(2, "Имя — от 2 до 40 символов").max(40).optional(),
    age: z.enum(AGE_RANGES).optional(),
    city: z.enum(HOME_CITIES).optional(),
    activity: z.enum(ACTIVITIES).optional(),
    day: z.enum(DAY).optional(),
    track: z.enum(TRACKS).optional(),
    studyField: z.enum(STUDY).optional(),
    exams: multiple(EXAMS).optional(),
    studentHobbies: multiple(STUDENT_HOBBIES).optional(),
    studentNeeds: multiple(STUDENT_NEEDS).optional(),
    workField: z.enum(WORK).optional(),
    workFormat: z.enum(WORK_FORMAT).optional(),
    workHobbies: multiple(WORK_HOBBIES).optional(),
    workComfort: multiple(WORK_COMFORT).optional(),
    businessField: z.enum(BUSINESS).optional(),
    businessInterests: multiple(BUSINESS_INTERESTS).optional(),
    businessInspiration: multiple(BUSINESS_INSPIRATION).optional(),
    giftCategories: multiple(GIFT_CATEGORIES).optional(),
    giftStyle: z.enum(GIFT_STYLES).optional(),
    giftDislikes: z.string().trim().min(1, "Напишите ответ или «Нет»").max(500).optional(),
    giftHobbies: z.string().trim().max(500).optional(),
    handmade: z.enum(HANDMADE).optional(),
    giftRestrictions: multiple(RESTRICTIONS).optional(),
    restrictionDetails: z.string().trim().max(500).optional(),
  })
  .strict();

export type OnboardingAnswers = z.infer<typeof onboardingAnswersSchema>;
export type OnboardingKey = keyof OnboardingAnswers;
export interface OnboardingState {
  answers: OnboardingAnswers;
  completed: boolean;
}
export interface OnboardingQuestion {
  id: OnboardingKey;
  title: string;
  hint?: string;
  type: "text" | "textarea" | "single" | "multiple";
  options?: readonly string[];
  section: string;
  optional?: boolean;
  maxLength?: number;
  placeholder?: string;
}
const base: OnboardingQuestion[] = [
  {
    id: "displayName",
    title: "Как тебя называть?",
    hint: "Имя или предпочитаемое обращение.",
    type: "text",
    section: "Давай познакомимся",
  },
  { id: "age", title: "Сколько тебе лет?", options: AGE_RANGES, type: "single", section: "Давай познакомимся" },
  {
    id: "city",
    title: "В каком городе ты живёшь?",
    hint: "Покажем людей и группы из твоего города.",
    options: HOME_CITIES,
    type: "single",
    section: "Давай познакомимся",
  },
  {
    id: "activity",
    title: "Чем ты сейчас занимаешься?",
    options: ACTIVITIES,
    type: "single",
    section: "Немного о тебе",
  },
  {
    id: "day",
    title: "Как проходит большая часть твоего дня?",
    options: DAY,
    type: "single",
    section: "Немного о тебе",
  },
];
const student: OnboardingQuestion[] = [
  {
    id: "studyField",
    title: "На каком направлении учишься?",
    options: STUDY,
    type: "single",
    section: "Учёба и увлечения",
  },
  {
    id: "exams",
    title: "К каким экзаменам готовишься?",
    options: EXAMS,
    type: "multiple",
    section: "Учёба и увлечения",
  },
  {
    id: "studentHobbies",
    title: "Чем занимаешься в свободное время?",
    options: STUDENT_HOBBIES,
    type: "multiple",
    section: "То, что тебе нравится",
  },
  {
    id: "studentNeeds",
    title: "Что сейчас тебе больше всего пригодилось бы?",
    options: STUDENT_NEEDS,
    type: "multiple",
    section: "Идеи для подарков",
  },
];
const worker: OnboardingQuestion[] = [
  { id: "workField", title: "В какой сфере работаешь?", options: WORK, type: "single", section: "Работа и увлечения" },
  {
    id: "workFormat",
    title: "Какой у тебя формат работы?",
    options: WORK_FORMAT,
    type: "single",
    section: "Работа и увлечения",
  },
  {
    id: "workHobbies",
    title: "Чем занимаешься после работы?",
    options: WORK_HOBBIES,
    type: "multiple",
    section: "То, что тебе нравится",
  },
  {
    id: "workComfort",
    title: "Что сделало бы твой рабочий день приятнее?",
    options: WORK_COMFORT,
    type: "multiple",
    section: "Идеи для подарков",
  },
];
const business: OnboardingQuestion[] = [
  {
    id: "businessField",
    title: "В какой сфере развиваешься?",
    options: BUSINESS,
    type: "single",
    section: "Твоё дело",
  },
  {
    id: "businessInterests",
    title: "Что тебе интереснее всего?",
    options: BUSINESS_INTERESTS,
    type: "multiple",
    section: "То, что тебя увлекает",
  },
  {
    id: "businessInspiration",
    title: "Что могло бы вдохновить тебя?",
    options: BUSINESS_INSPIRATION,
    type: "multiple",
    section: "Идеи для подарков",
  },
];
const gifts: OnboardingQuestion[] = [
  {
    id: "giftCategories",
    title: "Что тебе нравится?",
    hint: "Можно выбрать несколько категорий подарков.",
    options: GIFT_CATEGORIES,
    type: "multiple",
    section: "Подарочные предпочтения",
  },
  {
    id: "giftStyle",
    title: "Какой подарок тебе ближе?",
    options: GIFT_STYLES,
    type: "single",
    section: "Подарочные предпочтения",
  },
  {
    id: "giftDislikes",
    title: "Что ты точно не хотел бы получить?",
    hint: "Если таких подарков нет, напиши «Нет».",
    placeholder: "Например, свечи с сильным ароматом…",
    type: "textarea",
    maxLength: 500,
    section: "Подарочные предпочтения",
  },
  {
    id: "giftHobbies",
    title: "Есть ли у тебя хобби или особые интересы, о которых стоит знать Санте?",
    hint: "Необязательно. Можно пропустить этот вопрос.",
    placeholder: "Расскажи о своём увлечении…",
    optional: true,
    type: "textarea",
    maxLength: 500,
    section: "Подарочные предпочтения",
  },
  {
    id: "handmade",
    title: "Как относишься к подаркам ручной работы?",
    options: HANDMADE,
    type: "single",
    section: "Подарочные предпочтения",
  },
  {
    id: "giftRestrictions",
    title: "Есть ли ограничения или пожелания?",
    hint: "Можно выбрать несколько. Если пожеланий нет, выбери «Нет ограничений».",
    options: RESTRICTIONS,
    type: "multiple",
    section: "Подарочные предпочтения",
  },
];

export function hasRestrictionDetails(answers: OnboardingAnswers): boolean {
  return Boolean(
    answers.giftRestrictions?.some((value) => value === "Аллергии или пищевые ограничения" || value === "Другое"),
  );
}

export function onboardingQuestions(answers: OnboardingAnswers): OnboardingQuestion[] {
  const questions = [...base];
  const activity = answers.activity;
  if (activity === "Другое")
    questions.push({
      id: "track",
      title: "Какие вопросы тебе ближе?",
      type: "single",
      options: TRACKS,
      section: "Выберем твой путь",
    });
  if (
    activity?.startsWith("Учусь") ||
    activity === "Работаю и учусь" ||
    (activity === "Другое" && answers.track === "Учёба")
  )
    questions.push(...student);
  if (activity === "Работаю" || activity === "Работаю и учусь" || (activity === "Другое" && answers.track === "Работа"))
    questions.push(...worker);
  if (
    activity === "Предприниматель / фрилансер" ||
    (activity === "Другое" && answers.track === "Предпринимательство и фриланс")
  )
    questions.push(...business);
  return [...questions, ...gifts];
}

export function onboardingQuestionAnswered(question: OnboardingQuestion, answers: OnboardingAnswers): boolean {
  const value = answers[question.id];
  if (question.optional && (value === undefined || value === "")) return true;
  const text = typeof value === "string" ? value.trim() : null;
  switch (question.type) {
    case "text":
      return text !== null && text.length >= 2 && text.length <= 40;
    case "textarea":
      return text !== null && text.length >= (question.optional ? 0 : 1) && text.length <= (question.maxLength ?? 500);
    case "multiple":
      return Array.isArray(value) && value.length > 0;
    case "single":
      return typeof value === "string" && Boolean(question.options?.includes(value));
  }
}

/** Варианты «нет ответа», которые нельзя совмещать с остальными в том же вопросе. */
export const EXCLUSIVE_OPTIONS = [
  { key: "exams", option: "Сейчас не готовлюсь", message: "Выберите экзамены или «Сейчас не готовлюсь»" },
  { key: "giftRestrictions", option: "Нет ограничений", message: "Выберите ограничения или «Нет ограничений»" },
] as const;

const MISSING_ANSWER: Record<OnboardingQuestion["type"], string> = {
  text: "Укажите имя",
  textarea: "Напишите ответ",
  single: "Выберите хотя бы один вариант",
  multiple: "Выберите хотя бы один вариант",
};

export function cleanOnboardingAnswers(answers: OnboardingAnswers): OnboardingAnswers {
  const visible = new Set(onboardingQuestions(answers).map((q) => q.id));
  if (hasRestrictionDetails(answers)) visible.add("restrictionDetails");
  return Object.fromEntries(
    Object.entries(answers).filter(([key]) => visible.has(key as OnboardingKey)),
  ) as OnboardingAnswers;
}

export const saveOnboardingSchema = z
  .object({ answers: onboardingAnswersSchema, completed: z.boolean() })
  .strict()
  .superRefine((input, ctx) => {
    if (input.completed) {
      for (const q of onboardingQuestions(input.answers)) {
        if (!onboardingQuestionAnswered(q, input.answers)) {
          ctx.addIssue({ code: "custom", path: ["answers", q.id], message: MISSING_ANSWER[q.type] });
        }
      }
    }
    for (const { key, option, message } of EXCLUSIVE_OPTIONS) {
      const selected: readonly string[] = input.answers[key] ?? [];
      if (selected.length > 1 && selected.includes(option))
        ctx.addIssue({ code: "custom", path: ["answers", key], message });
    }
  });
