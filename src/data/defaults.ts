import {
  BriefInput,
  EconomicsInput,
  QuickCalcState,
  ReadinessInput,
  SkuItem,
  TerminalConfig,
} from '../types/terminal';

export const DEVELOPER_TG_URL = 'https://t.me/AllexMaster';

export const DEFAULT_CONFIG: TerminalConfig = {
  profile: {
    name: 'Алина Пряхина',
    subtitle: 'Алина Пряхина · B2B',
    headline: 'Прямые закупки европейской косметики с фабрик в 2–5 раз дешевле',
    bio: 'Эксперт по прямому импорту и оптовым поставкам декоративной и уходовой косметики из Италии, Польши и Венгрии без посредников и переплат.',
    photoUrl: '/assets/aistudio/photo_2026-11-12_16-02-43_e6513c53.jpg',
    logoUrl: '',
  },
  messengers: {
    whatsappPhone: '79000000000',
    telegramUsername: 'Alina_Pryakhina',
    maxProfileUrl: 'https://max.ru/',
    avitoListingUrl: 'https://www.avito.ru/',
  },
  defaults: {
    eurRate: 94.0,
    defaultCurrencyMode: 'auto',
    defaultConversionMarkupPct: 0,
    factoryPriceEur: 2.8,
    baseFactoryPriceEur: 7.0,
    factoryDiscountPct: 60,
    quantity: 1000,
    logisticsPerUnitRub: 20,
    customsPerUnitRub: 10,
    wholesalePriceRub: 800,
    retailPriceRub: 1700,
    mpCommissionPct: 25,
    mpLogisticsRub: 110,
    returnsReservePct: 5,
    usnTaxPct: 6,
  },
  faq: [
    {
      id: 'faq-1',
      question: 'Какой минимальный бюджет и чек заказа на европейских фабриках?',
      answer:
        'Большинство проверенных фабрик Италии, Польши и Венгрии открывают B2B-заказы от 700–1 000 € (примерно 66 000–94 000 ₽ по текущему курсу). Этого достаточно для тестовой или первой рабочей партии без заморозки лишней оборотки.',
    },
    {
      id: 'faq-2',
      question: 'Как проходит оплата счёта в евро без валютных блокировок?',
      answer:
        'Работаем через проверенную команду платёжных агентов и ВЭД-подрядчиков. Вы оплачиваете в рублях по понятному расчёту, а агент проводит оплату инвойса на европейский завод в евро с закрывающими документами.',
    },
    {
      id: 'faq-3',
      question: 'Какие сроки выхода на первую поставку и доставки в РФ?',
      answer:
        'Открытие B2B-кабинета на фабрике, получение заводских прайсов со скидками 50–70% и согласование заказа занимает 1–2 недели. Далее отгрузка и логистика до РФ с таможенным оформлением проходят по согласованному графику.',
    },
    {
      id: 'faq-4',
      question: 'Как решается вопрос с декларациями соответствия и «Честным знаком»?',
      answer:
        'Команда подрядчиков закрывает таможню, сертификацию и маркировку «Честный знак» под ключ. По ряду популярных европейских брендов уже есть готовые декларации, что ускоряет и удешевляет запуск.',
    },
    {
      id: 'faq-5',
      question: 'Кому принадлежат контакты фабрик и подрядчиков после завершения работы?',
      answer:
        'Все прямые контакты экспорт-менеджеров заводов, логистов, таможенных брокеров и платёжных агентов остаются у вас навсегда. Вы не привязаны к посреднику и делаете повторные заказы напрямую.',
    },
    {
      id: 'faq-6',
      question: 'Можно ли получать бесплатные тестеры и просчитывать заказ до копейки заранее?',
      answer:
        'Да, многие фабрики предоставляют бесплатные тестеры при заказе, а себестоимость каждой позиции с учётом доставки, таможни и маркировки считается до рубля ещё до оплаты счёта на завод.',
    },
  ],
  adminPin: '2026',
};

export const EXPERT_CREDENTIALS: string[] = [
  '11 лет практики в beauty-бизнесе (с нуля до оптовых оборотов 5+ млн ₽/мес)',
  'Официальный дистрибьютор, прямые контракты с фабриками Италии, Польши и Венгрии',
  'Международные выставки в Европе, России и СНГ (включая InterCHARM), сотни переговоров с владельцами заводов',
  'Готовая команда подрядчиков: оплата в евро, доставка, таможня, сертификация, декларации и «Честный знак»',
];

export const PAIN_POINTS: { title: string; text: string }[] = [
  {
    title: 'Переплата посредникам 350–500 тыс. ₽ с партии',
    text: 'Российские оптовики закладывают 100–200% собственной наценки поверх заводской цены.',
  },
  {
    title: 'Нехватка оборотных средств',
    text: 'Высокая закупочная цена в РФ съедает бюджет и не даёт масштабировать ходовые позиции.',
  },
  {
    title: 'Короткие сроки годности и нет тестеров',
    text: 'На оптовых складах часто отдают остатки со слабым запасом срока без бесплатных пробников.',
  },
  {
    title: 'Конкуренция со своим же оптовиком на WB/Ozon',
    text: 'Поставщик сам выходит на маркетплейсы с ценой, с которой перекупщику невозможно конкурировать.',
  },
  {
    title: 'Барьеры ВЭД, оплаты в евро и «Честного знака»',
    text: 'Страх валютных платежей, таможенного оформления и маркировки без проверенных подрядчиков.',
  },
];

export const THREE_STEPS: { step: string; title: string; text: string }[] = [
  {
    step: 'Шаг 1',
    title: 'Подбор фабрик и получение заводских прайсов',
    text: 'Прямые контакты экспорт-менеджеров, открытие B2B-кабинетов, заводские скидки 50–70% и доступ к бесплатным тестерам.',
  },
  {
    step: 'Шаг 2',
    title: 'Формирование заказа без неликвида',
    text: 'Отбор маржинальных SKU под ваш канал продаж и точный расчёт себестоимости до рубля ещё до оплаты счёта фабрике.',
  },
  {
    step: 'Шаг 3',
    title: 'Оплата, логистика, таможня и «Честный знак» под ключ',
    text: 'Проведение оплаты в евро, доставка, декларации и маркировка. Все контакты фабрик и подрядчиков остаются у вас навсегда.',
  },
];

export const CLIENT_CASES: {
  name: string;
  role: string;
  metric: string;
  summary: string;
}[] = [
  {
    name: 'Анастасия',
    role: 'Дистрибьютор европейской косметики',
    metric: 'Наценка от 500% · до 700–800% на ряде SKU',
    summary:
      'Выход напрямую на европейские заводы без неликвидных остатков и переплаты российским посредникам.',
  },
  {
    name: 'Анна',
    role: 'Владелица магазина косметики',
    metric: 'В 2+ раза больше товара за прежний бюджет',
    summary:
      'Получила индивидуальные скидки от фабрик, бесплатные тестеры и полный пакет документов под ключ.',
  },
];

export const DEFAULT_QUICK_CALC: QuickCalcState = {
  channel: 'Селлер WB и Ozon',
  budgetEur: 2800,
};

export function createEconomicsFromDefaults(
  defaults: TerminalConfig['defaults']
): EconomicsInput {
  return {
    eurRate: defaults.eurRate,
    factoryPriceMode: 'discounted',
    factoryPriceEur: defaults.factoryPriceEur,
    baseFactoryPriceEur: defaults.baseFactoryPriceEur,
    factoryDiscountPct: defaults.factoryDiscountPct,
    quantity: defaults.quantity,
    logisticsPerUnitRub: defaults.logisticsPerUnitRub,
    customsPerUnitRub: defaults.customsPerUnitRub,
    wholesalePriceRub: defaults.wholesalePriceRub,
    salesMode: 'marketplace',
    retailPriceRub: defaults.retailPriceRub,
    mpCommissionPct: defaults.mpCommissionPct,
    mpLogisticsRub: defaults.mpLogisticsRub,
    returnsReservePct: defaults.returnsReservePct,
    usnTaxPct: defaults.usnTaxPct,
  };
}

export const DEFAULT_READINESS: ReadinessInput = {
  budgetEur: 2800,
  contingencyPct: 15,
  turnoverDays: 60,
  shelfLifeMonths: 24,
  chestnyZnakReady: 'need_help',
  euroPaymentReady: 'need_contractor',
};

export const DEFAULT_SKUS: SkuItem[] = [
  {
    id: 'sku-1',
    name: 'Увлажняющий крем для лица 50 мл',
    category: 'Уход за лицом',
    purchaseEur: 2.8,
    retailRub: 1700,
    mpCommissionPct: 25,
    mpLogisticsRub: 110,
    returnsPct: 5,
    stockQty: 420,
  },
  {
    id: 'sku-2',
    name: 'Матовая жидкая помада Longwear',
    category: 'Декоративная косметика',
    purchaseEur: 1.9,
    retailRub: 1290,
    mpCommissionPct: 25,
    mpLogisticsRub: 95,
    returnsPct: 4,
    stockQty: 600,
  },
  {
    id: 'sku-3',
    name: 'Сыворотка с ниацинамидом 30 мл',
    category: 'Активный уход',
    purchaseEur: 3.4,
    retailRub: 1950,
    mpCommissionPct: 24,
    mpLogisticsRub: 110,
    returnsPct: 5,
    stockQty: 280,
  },
  {
    id: 'sku-4',
    name: 'Тушь для ресниц Volume Effect',
    category: 'Декоративная косметика',
    purchaseEur: 2.5,
    retailRub: 990,
    mpCommissionPct: 25,
    mpLogisticsRub: 105,
    returnsPct: 6,
    stockQty: 350,
  },
  {
    id: 'sku-5',
    name: 'Ночная восстанавливающая маска 75 мл',
    category: 'Уход за лицом',
    purchaseEur: 3.1,
    retailRub: 1180,
    mpCommissionPct: 25,
    mpLogisticsRub: 115,
    returnsPct: 5,
    stockQty: 190,
  },
  {
    id: 'sku-6',
    name: 'Питательный бальзам для губ',
    category: 'Уход за губами',
    purchaseEur: 2.2,
    retailRub: 560,
    mpCommissionPct: 25,
    mpLogisticsRub: 95,
    returnsPct: 7,
    stockQty: 500,
  },
];

export const DEFAULT_BRIEF: BriefInput = {
  clientName: '',
  city: '',
  channel: 'Селлер WB и Ozon',
  budgetText: '2 800 € (263 200 ₽)',
  countries: ['Италия', 'Польша'],
  needsFreeTesters: true,
  needsDeclarationsAndCz: true,
  comment: '',
};

export const COUNTRY_OPTIONS = ['Италия', 'Польша', 'Венгрия', 'Другие'] as const;

export const CHANNEL_OPTIONS = [
  'Салон красоты',
  'Магазин косметики',
  'Оптовик',
  'Селлер WB и Ozon',
] as const;
