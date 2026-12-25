export type DirectionId = 'implant' | 'veneers' | 'ortho' | 'ct';

export interface TreatmentStep {
  index: number;
  title: string;
  visits: number;
  weeks: string;
  healingWindow: string;
  detail: string;
  priceMin: number;
  priceMax: number;
}

export interface ScopeOption {
  id: string;
  label: string;
  multiplier: number;
  note: string;
}

export interface Doctor {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  directions: DirectionId[];
  nextSlot: string;
  licenseNote: string;
  languages: string;
}

export interface TreatmentDirection {
  id: DirectionId;
  label: string;
  shortDesc: string;
  doctorId: string;
  totalWeeks: string;
  totalVisits: string;
  warrantyNote: string;
  scopes: ScopeOption[];
  steps: TreatmentStep[];
}

export interface DaySlotGroup {
  id: string;
  dayLabel: string;
  dateLabel: string;
  slots: { time: string; busy?: boolean }[];
}

export const DOCTORS: Doctor[] = [
  {
    id: 'galaev',
    name: 'Аслан Галаев',
    role: 'Хирург-имплантолог',
    experienceYears: 11,
    directions: ['implant', 'ct'],
    nextSlot: 'Вт, 11:00',
    licenseNote: 'Аккредитация по хирургической стоматологии (демо)',
    languages: 'Русский, осетинский',
  },
  {
    id: 'bekova',
    name: 'Мадина Бекова',
    role: 'Стоматолог-ортопед',
    experienceYears: 9,
    directions: ['veneers', 'implant'],
    nextSlot: 'Ср, 09:30',
    licenseNote: 'Протоколы керамической реставрации E.max (демо)',
    languages: 'Русский, английский',
  },
  {
    id: 'kostoev',
    name: 'Тимур Костоев',
    role: 'Врач-ортодонт',
    experienceYears: 8,
    directions: ['ortho'],
    nextSlot: 'Чт, 13:30',
    licenseNote: 'Элайнеры и самолигирующие системы (демо)',
    languages: 'Русский, английский',
  },
  {
    id: 'morozova',
    name: 'Елена Морозова',
    role: 'Врач-рентгенолог (КЛКТ)',
    experienceYears: 10,
    directions: ['ct', 'implant', 'ortho'],
    nextSlot: 'Пн, 15:00',
    licenseNote: 'Конусно-лучевая компьютерная томография (демо)',
    languages: 'Русский',
  },
];

export const DIRECTIONS: TreatmentDirection[] = [
  {
    id: 'implant',
    label: 'Имплантация',
    shortDesc: 'Восстановление одного зуба или сегмента с планированием по КТ и хирургическим шаблоном',
    doctorId: 'galaev',
    totalWeeks: '12–16 нед.',
    totalVisits: '4 визита',
    warrantyNote: 'Письменный протокол и паспорт имплантата',
    scopes: [
      { id: 'single', label: '1 ед.', multiplier: 1, note: 'Один имплантат с циркониевой коронкой' },
      { id: 'pair', label: '2 ед.', multiplier: 1.9, note: 'Два соседних зуба, один хирургический шаблон' },
      { id: 'segment', label: '3 ед.', multiplier: 2.75, note: 'Мост на двух опорах или три единицы' },
    ],
    steps: [
      {
        index: 1,
        title: 'КЛКТ-снимок и план по объёму кости',
        visits: 1,
        weeks: 'Неделя 1',
        healingWindow: 'Заключение в день визита',
        detail: 'Делаем 3D-снимок обеих челюстей, оцениваем ширину и плотность кости, фиксируем полную смету на бумаге до операции.',
        priceMin: 3500,
        priceMax: 5200,
      },
      {
        index: 2,
        title: 'Установка имплантата по шаблону',
        visits: 1,
        weeks: 'Неделя 2',
        healingWindow: 'Восстановление 7 дней, остеоинтеграция 10–14 нед.',
        detail: 'Местная анестезия и навигационный шаблон для точного угла наклона. Контрольный снимок и памятка на первую неделю.',
        priceMin: 28000,
        priceMax: 42000,
      },
      {
        index: 3,
        title: 'Скан и фиксация постоянной коронки',
        visits: 2,
        weeks: 'Недели 12–16',
        healingWindow: 'Адаптация прикуса 2–3 дня',
        detail: 'После приживления снимаем цифровой слепок, примеряем керамическую коронку на прикус и оттенок соседних зубов.',
        priceMin: 22000,
        priceMax: 34000,
      },
    ],
  },
  {
    id: 'veneers',
    label: 'Виниры',
    shortDesc: 'Тонкие керамические накладки E.max с предварительной примеркой формы на модели',
    doctorId: 'bekova',
    totalWeeks: '3–4 нед.',
    totalVisits: '3 визита',
    warrantyNote: 'Примерка воскового макета до обточки эмали',
    scopes: [
      { id: 'zone2', label: '2 ед.', multiplier: 1, note: 'Коррекция центральных резцов или скола' },
      { id: 'zone4', label: '4 ед.', multiplier: 1.9, note: 'Фронтальная группа резцов' },
      { id: 'zone6', label: '6 ед.', multiplier: 2.75, note: 'Полная линия улыбки верхней дуги' },
    ],
    steps: [
      {
        index: 1,
        title: 'Фотопротокол и диагностический слепок',
        visits: 1,
        weeks: 'Неделя 1',
        healingWindow: 'Без вмешательства в ткани',
        detail: 'Снимаем пропорции зубной дуги и готовим гипсовую модель. Обсуждаем оттенок при дневном свете.',
        priceMin: 6000,
        priceMax: 9500,
      },
      {
        index: 2,
        title: 'Примерка макета и щадящая подготовка',
        visits: 1,
        weeks: 'Неделя 2',
        healingWindow: 'Временные накладки на 7–10 дней',
        detail: 'Переносим форму на зубы временным материалом без вмешательства в ткани. После согласования готовим поверхности под накладки.',
        priceMin: 18000,
        priceMax: 24000,
      },
      {
        index: 3,
        title: 'Фиксация керамических накладок E.max',
        visits: 1,
        weeks: 'Недели 3–4',
        healingWindow: 'Стабилизация десны 3–5 дней',
        detail: 'Проверка прилегания краёв под увеличением, адгезивная фиксация и контроль контактов при смыкании.',
        priceMin: 44000,
        priceMax: 58000,
      },
    ],
  },
  {
    id: 'ortho',
    label: 'Ортодонтия',
    shortDesc: 'Выравнивание прикуса на металлических брекетах или прозрачных капах с графиком визитов',
    doctorId: 'kostoev',
    totalWeeks: '36–64 нед.',
    totalVisits: '10–14 визитов',
    warrantyNote: 'Ретенционный протокол входит в финальный этап',
    scopes: [
      { id: 'braces', label: 'Брекеты', multiplier: 1, note: 'Самолигирующая система на обе челюсти' },
      { id: 'ceramic', label: 'Керамика', multiplier: 1.25, note: 'Менее заметный контур на фронтальной зоне' },
      { id: 'aligners', label: 'Элайнеры', multiplier: 1.65, note: 'Серия сменных кап по цифровому плану' },
    ],
    steps: [
      {
        index: 1,
        title: 'Диагностика прикуса и 3D-план перемещений',
        visits: 1,
        weeks: 'Недели 1–2',
        healingWindow: 'Подготовка расчёта 5 рабочих дней',
        detail: 'ТРГ, КЛКТ и слепки дуг. Врач показывает прогнозную последовательность шагов и называет срок ношения.',
        priceMin: 9500,
        priceMax: 14000,
      },
      {
        index: 2,
        title: 'Фиксация системы и плановые осмотры',
        visits: 10,
        weeks: 'Месяцы 1–12',
        healingWindow: 'Адаптация слизистой 5–7 дней после активации',
        detail: 'Смена дуг или комплектов кап раз в 4–6 недель. На каждом визите оцениваем контакты и гигиену.',
        priceMin: 78000,
        priceMax: 118000,
      },
      {
        index: 3,
        title: 'Снятие и установка ретейнеров',
        visits: 2,
        weeks: 'Финал курса',
        healingWindow: 'Контрольный осмотр через 3 месяца',
        detail: 'Полировка эмали, фиксация несъёмной проволоки с внутренней стороны и изготовление ночной капы.',
        priceMin: 16000,
        priceMax: 24000,
      },
    ],
  },
  {
    id: 'ct',
    label: 'КТ-диагностика',
    shortDesc: 'Конусно-лучевая томография с низкой лучевой нагрузкой и записью на носитель за 15 минут',
    doctorId: 'morozova',
    totalWeeks: '1 день',
    totalVisits: '1 визит',
    warrantyNote: 'Архив DICOM без привязки к нашей клинике',
    scopes: [
      { id: 'segment', label: '5×5 см', multiplier: 1, note: 'Локальная зона на 2–4 зуба' },
      { id: 'jaw', label: '1 дуга', multiplier: 1.35, note: 'Верхняя или нижняя челюсть целиком' },
      { id: 'full', label: '2 дуги', multiplier: 1.85, note: 'Расширенный обзор 12×10 см с описанием пазух' },
    ],
    steps: [
      {
        index: 1,
        title: 'Скан в положении стоя (14 секунд)',
        visits: 1,
        weeks: 'День визита',
        healingWindow: 'Реабилитация не требуется',
        detail: 'Занимает около 10 минут вместе с подготовкой. Защитный фартук и фиксация положения головы.',
        priceMin: 1900,
        priceMax: 2600,
      },
      {
        index: 2,
        title: 'Описание рентгенолога',
        visits: 0,
        weeks: 'В течение дня',
        healingWindow: 'Готовность PDF до 4 часов',
        detail: 'Письменное заключение по каналам, корням, костным карманам и прилегающим пазухам в понятном PDF.',
        priceMin: 1200,
        priceMax: 1900,
      },
      {
        index: 3,
        title: 'Передача DICOM-архива',
        visits: 0,
        weeks: 'День визита',
        healingWindow: 'Совместим с ПО любого хирурга или ортодонта',
        detail: 'Записываем исследование с просмотрщиком для любого хирурга или ортодонта.',
        priceMin: 0,
        priceMax: 0,
      },
    ],
  },
];

export const SCHEDULE_DAYS: DaySlotGroup[] = [
  {
    id: 'mon',
    dayLabel: 'Пн',
    dateLabel: '12 мая',
    slots: [
      { time: '09:30', busy: true },
      { time: '11:00' },
      { time: '13:30' },
      { time: '15:00' },
      { time: '16:30', busy: true },
      { time: '18:00' },
    ],
  },
  {
    id: 'tue',
    dayLabel: 'Вт',
    dateLabel: '13 мая',
    slots: [
      { time: '09:30' },
      { time: '11:00' },
      { time: '13:30', busy: true },
      { time: '15:00' },
      { time: '16:30' },
      { time: '18:00' },
    ],
  },
  {
    id: 'wed',
    dayLabel: 'Ср',
    dateLabel: '14 мая',
    slots: [
      { time: '09:30' },
      { time: '11:00', busy: true },
      { time: '13:30' },
      { time: '15:00' },
      { time: '16:30' },
      { time: '18:00', busy: true },
    ],
  },
  {
    id: 'thu',
    dayLabel: 'Чт',
    dateLabel: '15 мая',
    slots: [
      { time: '09:30' },
      { time: '11:00' },
      { time: '13:30' },
      { time: '15:00', busy: true },
      { time: '16:30' },
      { time: '18:00' },
    ],
  },
  {
    id: 'fri',
    dayLabel: 'Пт',
    dateLabel: '16 мая',
    slots: [
      { time: '09:30', busy: true },
      { time: '11:00' },
      { time: '13:30' },
      { time: '15:00' },
      { time: '16:30' },
      { time: '18:00' },
    ],
  },
];

export const MODEL_SPECS = [
  { label: 'Основание слепка', value: 'Высокопрочный гипс IV класса' },
  { label: 'Реставрация (правый слой)', value: 'Керамика E.max / диоксид циркония' },
  { label: 'Схема прилегания', value: 'Допуск края до 0,04 мм' },
  { label: 'Совмещение снимков', value: 'Единая точка съёмки на штативе' },
];

export const COMPLIANCE_ITEMS = [
  { code: 'ЛО-XX', label: 'Лицензия (демо)', value: 'ЛО-XX-XX-XXXXXX · демонстрационные данные' },
  { code: 'ИНН', label: 'Юридическое лицо (демо)', value: 'ООО «Опора Клиник» · ИНН 0000000000' },
  { code: '152-ФЗ', label: 'Хранение данных', value: 'Форма не отправляет имя и телефон без отметки согласия' },
  { code: 'РФ', label: 'Инфраструктура', value: 'Статический сайт без зарубежных шрифтов и трекеров' },
];

export function formatRub(value: number): string {
  return `${Math.round(value).toLocaleString('ru-RU').replace(/\s/g, '\u00A0')}\u00A0₽`;
}

export function formatRange(min: number, max: number): string {
  if (min === 0 && max === 0) return 'Включено';
  if (min === max) return formatRub(min);
  const minText = Math.round(min).toLocaleString('ru-RU').replace(/\s/g, '\u00A0');
  const maxText = Math.round(max).toLocaleString('ru-RU').replace(/\s/g, '\u00A0');
  return `${minText}–${maxText}\u00A0₽`;
}
