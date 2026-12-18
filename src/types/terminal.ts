export type TabId =
  | 'home'
  | 'economics'
  | 'readiness'
  | 'assortment'
  | 'brief'
  | 'faq'
  | 'admin';

export type FontStep = -3 | -2 | -1 | 0 | 1 | 2 | 3;

export const FONT_STEP_PX: Record<FontStep, number> = {
  [-3]: 13,
  [-2]: 15,
  [-1]: 17,
  [0]: 19,
  [1]: 21,
  [2]: 23,
  [3]: 25,
};

export const FONT_STEP_MIN: FontStep = -3;
export const FONT_STEP_MAX: FontStep = 3;

export type BusinessChannel =
  | 'Салон красоты'
  | 'Магазин косметики'
  | 'Оптовик'
  | 'Селлер WB и Ozon';

export type SalesMode = 'wholesale' | 'marketplace';

export type FactoryPriceMode = 'discounted' | 'base';

export type CurrencyMode = 'auto' | 'manual';

export interface CurrencyState {
  mode: CurrencyMode;
  cbrEurRate: number | null;
  cbrUsdRate: number | null;
  cbrDate: string | null;
  lastSyncedAt: string | null;
  manualEurRate: number;
  conversionMarkupPct: number;
}

export interface ProfileSettings {
  name: string;
  subtitle: string;
  headline: string;
  bio: string;
  photoUrl: string;
  logoUrl: string;
}

export interface MessengerSettings {
  whatsappPhone: string;
  telegramUsername: string;
  maxProfileUrl: string;
  avitoListingUrl: string;
}

export interface DefaultCalcParams {
  eurRate: number;
  defaultCurrencyMode: CurrencyMode;
  defaultConversionMarkupPct: number;
  factoryPriceEur: number;
  baseFactoryPriceEur: number;
  factoryDiscountPct: number;
  quantity: number;
  logisticsPerUnitRub: number;
  customsPerUnitRub: number;
  wholesalePriceRub: number;
  retailPriceRub: number;
  mpCommissionPct: number;
  mpLogisticsRub: number;
  returnsReservePct: number;
  usnTaxPct: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TerminalConfig {
  profile: ProfileSettings;
  messengers: MessengerSettings;
  defaults: DefaultCalcParams;
  faq: FaqItem[];
  adminPin: string;
}

export interface QuickCalcState {
  channel: BusinessChannel;
  budgetEur: number;
}

export interface EconomicsInput {
  eurRate: number;
  factoryPriceMode: FactoryPriceMode;
  factoryPriceEur: number;
  baseFactoryPriceEur: number;
  factoryDiscountPct: number;
  quantity: number;
  logisticsPerUnitRub: number;
  customsPerUnitRub: number;
  wholesalePriceRub: number;
  salesMode: SalesMode;
  retailPriceRub: number;
  mpCommissionPct: number;
  mpLogisticsRub: number;
  returnsReservePct: number;
  usnTaxPct: number;
}

export interface EconomicsResult {
  effectiveFactoryEur: number;
  factoryUnitRub: number;
  landedUnitRub: number;
  batchPurchaseEur: number;
  batchCostRub: number;
  meetsMinOrder: boolean;
  wholesaleBatchRub: number;
  savingsVsWholesaleRub: number;
  advantageMultiplier: number;
  retailBatchRub: number;
  grossDifferenceRub: number;
  mpCommissionRubPerUnit: number;
  mpLogisticsRubPerUnit: number;
  returnsRubPerUnit: number;
  usnTaxRubPerUnit: number;
  totalSellingExpensesPerUnit: number;
  netProfitPerUnitRub: number;
  netProfitBatchRub: number;
  netMarginPct: number;
  breakEvenUnits: number | null;
  hasPositiveUnitEconomics: boolean;
}

export interface ReadinessInput {
  budgetEur: number;
  contingencyPct: number;
  turnoverDays: number;
  shelfLifeMonths: number;
  chestnyZnakReady: 'ready' | 'need_help' | 'not_ready';
  euroPaymentReady: 'ready' | 'need_contractor' | 'not_ready';
}

export type TrafficLight = 'green' | 'amber' | 'red';

export interface SkuItem {
  id: string;
  name: string;
  category: string;
  purchaseEur: number;
  retailRub: number;
  mpCommissionPct: number;
  mpLogisticsRub: number;
  returnsPct: number;
  stockQty: number;
}

export type SkuStatus = 'Лидер' | 'Норма' | 'Неликвид / риск';

export interface SkuCalculated extends SkuItem {
  costRub: number;
  netMarginRub: number;
  netMarginPct: number;
  status: SkuStatus;
  totalStockValueRub: number;
  totalPotentialProfitRub: number;
}

export interface BriefInput {
  clientName: string;
  city: string;
  channel: BusinessChannel;
  budgetText: string;
  countries: string[];
  needsFreeTesters: boolean;
  needsDeclarationsAndCz: boolean;
  comment: string;
}
