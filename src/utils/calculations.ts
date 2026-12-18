import {
  BriefInput,
  DefaultCalcParams,
  EconomicsInput,
  EconomicsResult,
  QuickCalcState,
  ReadinessInput,
  SkuCalculated,
  SkuItem,
  SkuStatus,
  TrafficLight,
} from '../types/terminal';

export function safeNum(value: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  if (!Number.isFinite(value) || Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatMoneyRub(value: number, decimals = 0): string {
  const clean = Number.isFinite(value) ? value : 0;
  const fixed = clean.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decimals > 0 ? `${formattedInt},${decPart} ₽` : `${formattedInt} ₽`;
}

export function formatMoneyEur(value: number, decimals = 0): string {
  const clean = Number.isFinite(value) ? value : 0;
  const fixed = clean.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decimals > 0 ? `${formattedInt},${decPart} €` : `${formattedInt} €`;
}

export function formatNumber(value: number, decimals = 0): string {
  const clean = Number.isFinite(value) ? value : 0;
  const fixed = clean.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decimals > 0 ? `${formattedInt},${decPart}` : formattedInt;
}

export function formatPercent(value: number, decimals = 1): string {
  const clean = Number.isFinite(value) ? value : 0;
  return `${clean.toFixed(decimals).replace('.', ',')}%`;
}

export function calculateQuickEstimate(
  quick: QuickCalcState,
  defaults: DefaultCalcParams
) {
  const budgetEur = safeNum(quick.budgetEur, 700, 15000);
  const eurRate = safeNum(defaults.eurRate, 1);
  const factoryEur = safeNum(defaults.factoryPriceEur, 0.1);
  const logistics = safeNum(defaults.logisticsPerUnitRub, 0);
  const customs = safeNum(defaults.customsPerUnitRub, 0);
  const wholesaleRub = safeNum(defaults.wholesalePriceRub, 0);

  const budgetRub = budgetEur * eurRate;
  const estimatedUnits = factoryEur > 0 ? Math.max(1, Math.round(budgetEur / factoryEur)) : 0;
  const landedUnitRub = factoryEur * eurRate + logistics + customs;
  const factoryTotalCostRub = estimatedUnits * landedUnitRub;
  const wholesaleTotalCostRub = estimatedUnits * wholesaleRub;
  const savingsRub = Math.max(0, wholesaleTotalCostRub - factoryTotalCostRub);
  const multiplier = landedUnitRub > 0 ? wholesaleRub / landedUnitRub : 0;

  return {
    budgetEur,
    budgetRub,
    estimatedUnits,
    landedUnitRub,
    wholesaleTotalCostRub,
    factoryTotalCostRub,
    savingsRub,
    multiplier,
  };
}

export function calculateEconomics(input: EconomicsInput): EconomicsResult {
  const eurRate = safeNum(input.eurRate, 0.01);
  const qty = Math.max(1, Math.round(safeNum(input.quantity, 1)));
  const logistics = safeNum(input.logisticsPerUnitRub, 0);
  const customs = safeNum(input.customsPerUnitRub, 0);
  const wholesalePrice = safeNum(input.wholesalePriceRub, 0);
  const retailPrice = safeNum(input.retailPriceRub, 0);

  let effectiveFactoryEur = safeNum(input.factoryPriceEur, 0);
  if (input.factoryPriceMode === 'base') {
    const base = safeNum(input.baseFactoryPriceEur, 0);
    const discount = safeNum(input.factoryDiscountPct, 0, 99);
    effectiveFactoryEur = base * (1 - discount / 100);
  }

  const factoryUnitRub = effectiveFactoryEur * eurRate;
  const landedUnitRub = factoryUnitRub + logistics + customs;
  const batchPurchaseEur = effectiveFactoryEur * qty;
  const batchCostRub = landedUnitRub * qty;
  const meetsMinOrder = batchPurchaseEur >= 700;

  const wholesaleBatchRub = wholesalePrice * qty;
  const savingsVsWholesaleRub = wholesaleBatchRub - batchCostRub;
  const advantageMultiplier = landedUnitRub > 0 ? wholesalePrice / landedUnitRub : 0;

  const retailBatchRub = retailPrice * qty;
  const grossDifferenceRub = retailBatchRub - batchCostRub;

  const isMp = input.salesMode === 'marketplace';
  const mpCommissionPct = isMp ? safeNum(input.mpCommissionPct, 0, 100) : 0;
  const mpLogistics = isMp ? safeNum(input.mpLogisticsRub, 0) : 0;
  const returnsPct = isMp ? safeNum(input.returnsReservePct, 0, 100) : 0;
  const usnPct = safeNum(input.usnTaxPct, 0, 100);

  const mpCommissionRubPerUnit = retailPrice * (mpCommissionPct / 100);
  const mpLogisticsRubPerUnit = mpLogistics;
  const returnsRubPerUnit = retailPrice * (returnsPct / 100);
  const usnTaxRubPerUnit = retailPrice * (usnPct / 100);

  const totalSellingExpensesPerUnit =
    mpCommissionRubPerUnit +
    mpLogisticsRubPerUnit +
    returnsRubPerUnit +
    usnTaxRubPerUnit;

  const netProfitPerUnitRub =
    retailPrice - landedUnitRub - totalSellingExpensesPerUnit;
  const netProfitBatchRub = netProfitPerUnitRub * qty;
  const netMarginPct =
    retailPrice > 0 ? (netProfitPerUnitRub / retailPrice) * 100 : 0;

  const netProceedsPerUnit = retailPrice - totalSellingExpensesPerUnit;
  const breakEvenUnits =
    netProceedsPerUnit > 0 ? Math.ceil(batchCostRub / netProceedsPerUnit) : null;

  return {
    effectiveFactoryEur,
    factoryUnitRub,
    landedUnitRub,
    batchPurchaseEur,
    batchCostRub,
    meetsMinOrder,
    wholesaleBatchRub,
    savingsVsWholesaleRub,
    advantageMultiplier,
    retailBatchRub,
    grossDifferenceRub,
    mpCommissionRubPerUnit,
    mpLogisticsRubPerUnit,
    returnsRubPerUnit,
    usnTaxRubPerUnit,
    totalSellingExpensesPerUnit,
    netProfitPerUnitRub,
    netProfitBatchRub,
    netMarginPct,
    breakEvenUnits,
    hasPositiveUnitEconomics: netProfitPerUnitRub > 0,
  };
}

export interface ReadinessEvaluation {
  budgetEur: number;
  budgetRub: number;
  logisticsAndDocsRub: number;
  reserveRub: number;
  totalRequiredRub: number;
  netPurchaseCapacityEur: number;
  cashGapRisk: { level: TrafficLight; label: string; detail: string };
  shelfLifeRisk: { level: TrafficLight; label: string; detail: string };
  complianceRisk: { level: TrafficLight; label: string; detail: string };
  overallStatus: TrafficLight;
  recommendationTitle: string;
  recommendationSteps: string[];
}

export function evaluateReadiness(
  input: ReadinessInput,
  defaults: DefaultCalcParams
): ReadinessEvaluation {
  const eurRate = safeNum(defaults.eurRate, 1);
  const budgetEur = safeNum(input.budgetEur, 0);
  const contingencyPct = safeNum(input.contingencyPct, 0, 100);
  const turnoverDays = safeNum(input.turnoverDays, 1);
  const shelfLifeMonths = safeNum(input.shelfLifeMonths, 1);

  const budgetRub = budgetEur * eurRate;
  // Estimate ~11.5% of factory purchase for logistics + customs + CZ based on 30 RUB / 263 RUB
  const logisticsShare =
    defaults.factoryPriceEur > 0
      ? (defaults.logisticsPerUnitRub + defaults.customsPerUnitRub) /
        (defaults.factoryPriceEur * eurRate)
      : 0.12;

  const totalMultiplier = 1 + logisticsShare + contingencyPct / 100;
  const netPurchaseCapacityEur = totalMultiplier > 0 ? budgetEur / totalMultiplier : 0;
  const netPurchaseRub = netPurchaseCapacityEur * eurRate;
  const logisticsAndDocsRub = netPurchaseRub * logisticsShare;
  const reserveRub = netPurchaseRub * (contingencyPct / 100);
  const totalRequiredRub = netPurchaseRub + logisticsAndDocsRub + reserveRub;

  // Risk 1: Cash gap & budget reserve
  let cashGapRisk: ReadinessEvaluation['cashGapRisk'];
  if (budgetEur < 700) {
    cashGapRisk = {
      level: 'red',
      label: 'Бюджет ниже порога фабрики',
      detail:
        'Большинство заводов отгружают от 700–1 000 €. При текущей сумме не хватит на минимальную партию и доставку.',
    };
  } else if (contingencyPct < 15 || turnoverDays > 90 || netPurchaseCapacityEur < 700) {
    cashGapRisk = {
      level: 'amber',
      label: 'Умеренный риск кассового разрыва',
      detail:
        contingencyPct < 15
          ? 'Резерв ниже рекомендуемых 15–20% — колебания курса или доп. расходы по сертификации могут сжать оборотку.'
          : netPurchaseCapacityEur < 700
            ? 'После вычета логистики и резерва чистая закупка ниже 700 €. Потребуется добор бюджета или тестовая складчина.'
            : 'Оборачиваемость свыше 90 дней требует аккуратного подбора только высоколиквидных SKU.',
    };
  } else {
    cashGapRisk = {
      level: 'green',
      label: 'Комфортный запас прочности',
      detail:
        'Бюджет покрывает минимальный заказ фабрики (≥ 700 €), доставку, документы и рекомендуемый резерв 15–20%.',
    };
  }

  // Risk 2: Shelf life vs turnover
  const turnoverMonths = turnoverDays / 30;
  const remainingAfterSale = shelfLifeMonths - turnoverMonths;
  let shelfLifeRisk: ReadinessEvaluation['shelfLifeRisk'];
  if (shelfLifeMonths < 12 || remainingAfterSale < 6) {
    shelfLifeRisk = {
      level: 'red',
      label: 'Риск короткого срока годности',
      detail:
        'При остаточном сроке менее 12 мес. маркетплейсы (WB/Ozon) могут не принять поставку или часть товара уйдёт в неликвид.',
    };
  } else if (shelfLifeMonths < 18 || remainingAfterSale < 12) {
    shelfLifeRisk = {
      level: 'amber',
      label: 'Требуется контроль даты производства',
      detail:
        'Рекомендуется запрашивать у экспорт-менеджера свежую варку (остаточный срок от 24 мес.) и отбирать быстрые позиции.',
    };
  } else {
    shelfLifeRisk = {
      level: 'green',
      label: 'Безопасный запас срока годности',
      detail:
        'Прямые отгрузки с европейских фабрик обеспечивают свежие партии с запасом годности под приёмку WB/Ozon и розницы.',
    };
  }

  // Risk 3: Compliance (Chestny ZNAK + EUR payment)
  let complianceRisk: ReadinessEvaluation['complianceRisk'];
  if (input.chestnyZnakReady === 'not_ready' && input.euroPaymentReady === 'not_ready') {
    complianceRisk = {
      level: 'red',
      label: 'Не закрыты ВЭД-процессы',
      detail:
        'Без платёжного агента для оплаты в евро и оператора «Честного знака» самостоятельная закупка приведёт к простою на таможне.',
    };
  } else if (
    input.chestnyZnakReady !== 'ready' ||
    input.euroPaymentReady !== 'ready'
  ) {
    complianceRisk = {
      level: 'amber',
      label: 'Закрывается командой подрядчиков',
      detail:
        'Оплату в евро, декларации соответствия и коды «Честный знак» можно передать готовым подрядчикам под ключ.',
    };
  } else {
    complianceRisk = {
      level: 'green',
      label: 'Полная операционная готовность',
      detail:
        'Инфраструктура оплаты и маркировки готова — выход на первую поставку возможен за 1–2 недели.',
    };
  }

  const levels = [cashGapRisk.level, shelfLifeRisk.level, complianceRisk.level];
  const overallStatus: TrafficLight = levels.includes('red')
    ? 'red'
    : levels.includes('amber')
      ? 'amber'
      : 'green';

  let recommendationTitle = 'Запуск прямой поставки под ключ';
  let recommendationSteps: string[] = [];

  if (budgetEur < 700) {
    recommendationTitle = 'Накопить или расширить стартовый бюджет до 1 000 €';
    recommendationSteps = [
      'Ориентируйтесь на минимальный порог прямого заказа 700–1 000 € плюс 15–20% резерв на доставку, декларации и «Честный знак».',
      'Рассчитайте точную юнит-экономику 2–3 флагманских SKU во вкладке «Экономика: Фабрика vs Опт».',
      'Сформируйте бриф «ЕВРОПА», чтобы подобрать фабрику с минимальным порогом входа.',
    ];
  } else if (overallStatus === 'red') {
    recommendationTitle = 'Сначала закрыть критические ограничения, затем тестовый заказ';
    recommendationSteps = [
      'Подключите готового платёжного агента и ВЭД-подрядчика для оплаты инвойса в евро и оформления «Честного знака».',
      'Запросите у фабрики позиции со сроком годности от 24 месяцев и бесплатные тестеры.',
      'Стартуйте с тестовой партии 700–1 000 € из 3–5 ходовых позиций.',
    ];
  } else if (budgetEur < 1500 || overallStatus === 'amber') {
    recommendationTitle = 'Тестовая партия 700–1 000 € и усиление резерва';
    recommendationSteps = [
      'Заложите резерв 15–20% от бюджета на логистику, таможню, декларации и маркировку «Честный знак».',
      'Отберите 4–6 позиций с маржой от 30% для быстрой оборачиваемости за 45–60 дней.',
      'Отправьте бриф Алине для подбора 2–3 фабрик с готовыми декларациями и минимальным порогом отгрузки.',
    ];
  } else {
    recommendationTitle = 'Готовность к прямой поставке с фабрики за 1–2 недели';
    recommendationSteps = [
      'Получите прямые заводские прайсы со скидками 50–70% и запросите бесплатные тестеры.',
      'Зафиксируйте себестоимость каждой позиции до рубля до выставления счёта на завод.',
      'Запустите оплату в евро, логистику, таможню и «Честный знак» через проверенную команду подрядчиков.',
    ];
  }

  return {
    budgetEur,
    budgetRub,
    logisticsAndDocsRub,
    reserveRub,
    totalRequiredRub,
    netPurchaseCapacityEur,
    cashGapRisk,
    shelfLifeRisk,
    complianceRisk,
    overallStatus,
    recommendationTitle,
    recommendationSteps,
  };
}

export function calculateSkuRow(
  item: SkuItem,
  defaults: DefaultCalcParams
): SkuCalculated {
  const eurRate = safeNum(defaults.eurRate, 1);
  const logistics = safeNum(defaults.logisticsPerUnitRub, 0);
  const customs = safeNum(defaults.customsPerUnitRub, 0);
  const usnPct = safeNum(defaults.usnTaxPct, 0, 100);

  const purchaseEur = safeNum(item.purchaseEur, 0);
  const retailRub = safeNum(item.retailRub, 0);
  const mpCommissionPct = safeNum(item.mpCommissionPct, 0, 100);
  const mpLogisticsRub = safeNum(item.mpLogisticsRub, 0);
  const returnsPct = safeNum(item.returnsPct, 0, 100);
  const stockQty = Math.max(0, Math.round(safeNum(item.stockQty, 0)));

  const costRub = purchaseEur * eurRate + logistics + customs;
  const mpCommissionRub = retailRub * (mpCommissionPct / 100);
  const returnsRub = retailRub * (returnsPct / 100);
  const taxRub = retailRub * (usnPct / 100);

  const netMarginRub =
    retailRub - costRub - mpCommissionRub - mpLogisticsRub - returnsRub - taxRub;
  const netMarginPct = retailRub > 0 ? (netMarginRub / retailRub) * 100 : 0;

  let status: SkuStatus;
  if (netMarginPct > 30) {
    status = 'Лидер';
  } else if (netMarginPct >= 15) {
    status = 'Норма';
  } else {
    status = 'Неликвид / риск';
  }

  return {
    ...item,
    purchaseEur,
    retailRub,
    mpCommissionPct,
    mpLogisticsRub,
    returnsPct,
    stockQty,
    costRub,
    netMarginRub,
    netMarginPct,
    status,
    totalStockValueRub: costRub * stockQty,
    totalPotentialProfitRub: netMarginRub * stockQty,
  };
}

export function buildBriefMessage(
  brief: BriefInput,
  economics?: {
    unitCostRub: number;
    savingsRub: number;
    netMarginPct: number;
  }
): string {
  const countries =
    brief.countries.length > 0 ? brief.countries.join(', ') : 'Италия, Польша, Венгрия';

  const lines: string[] = [
    'ЕВРОПА — запрос на подбор фабрик и расчёт прямой закупки',
    '',
    brief.clientName.trim() ? `Имя: ${brief.clientName.trim()}` : '',
    brief.city.trim() ? `Город: ${brief.city.trim()}` : '',
    `Канал сбыта: ${brief.channel}`,
    `Ориентировочный бюджет: ${brief.budgetText || 'от 1 000 €'}`,
    `Интересующие страны: ${countries}`,
    `Бесплатные тестеры: ${brief.needsFreeTesters ? 'Да, интересуют' : 'Не обязательно'}`,
    `Декларации и «Честный знак» под ключ: ${brief.needsDeclarationsAndCz ? 'Да, нужны' : 'Свои ресурсы'}`,
  ];

  if (economics) {
    lines.push(
      `Расчёт из терминала: себестоимость ${formatMoneyRub(economics.unitCostRub, 2)}/шт., экономия против опта РФ ${formatMoneyRub(economics.savingsRub)}, маржа ${formatPercent(economics.netMarginPct)}`
    );
  }

  if (brief.comment.trim()) {
    lines.push(`Комментарий: ${brief.comment.trim()}`);
  }

  return lines.filter((line, idx, arr) => {
    if (line !== '') return true;
    return idx === 1 && arr[0] !== '';
  }).join('\n');
}

export function buildQuickMessengerMessage(
  quick: QuickCalcState,
  defaults: DefaultCalcParams
): string {
  const est = calculateQuickEstimate(quick, defaults);
  return [
    'ЕВРОПА — предварительный расчёт закупки',
    `Канал: ${quick.channel}`,
    `Бюджет: ${formatMoneyEur(est.budgetEur)} (${formatMoneyRub(est.budgetRub)})`,
    `Ориентировочная экономия против опта РФ: ${formatMoneyRub(est.savingsRub)} (в ${est.multiplier.toFixed(1).replace('.', ',')} раза выгоднее)`,
    'Прошу прислать условия выхода на прямые прайсы европейских фабрик.',
  ].join('\n');
}
