import { CurrencyState } from '../types/terminal';

export const CBR_DAILY_JSON_URL = 'https://www.cbr-xml-daily.ru/daily_json.js';
export const EUR_RATE_MIN = 50;
export const EUR_RATE_MAX = 300;

export interface CbrFetchResult {
  eurRate: number;
  usdRate: number | null;
  cbrDate: string;
  syncedAt: string;
}

export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function isValidEurRate(value: number): boolean {
  return Number.isFinite(value) && value >= EUR_RATE_MIN && value <= EUR_RATE_MAX;
}

export function validateEurRate(value: number | null): string | undefined {
  if (value === null || !Number.isFinite(value)) {
    return 'Введите числовое значение курса';
  }
  if (value < EUR_RATE_MIN || value > EUR_RATE_MAX) {
    return `Допустимый диапазон курса: от ${EUR_RATE_MIN} до ${EUR_RATE_MAX} ₽/€`;
  }
  return undefined;
}

export function getEffectiveEurRate(
  currency: CurrencyState,
  fallbackEurRate: number
): number {
  const safeFallback = isValidEurRate(fallbackEurRate) ? round2(fallbackEurRate) : 94.0;

  if (currency.mode === 'manual') {
    return isValidEurRate(currency.manualEurRate)
      ? round2(currency.manualEurRate)
      : safeFallback;
  }

  const baseCbr =
    currency.cbrEurRate !== null && isValidEurRate(currency.cbrEurRate)
      ? currency.cbrEurRate
      : safeFallback;

  const markup = Number.isFinite(currency.conversionMarkupPct)
    ? Math.max(0, Math.min(50, currency.conversionMarkupPct))
    : 0;

  return round2(baseCbr * (1 + markup / 100));
}

export async function fetchCbrRates(timeoutMs = 6000): Promise<CbrFetchResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(CBR_DAILY_JSON_URL, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const eurObj = data?.Valute?.EUR;
    if (!eurObj || typeof eurObj.Value !== 'number') {
      throw new Error('Invalid EUR payload');
    }

    const eurNominal =
      typeof eurObj.Nominal === 'number' && eurObj.Nominal > 0 ? eurObj.Nominal : 1;
    const eurRate = round2(eurObj.Value / eurNominal);
    if (!isValidEurRate(eurRate)) {
      throw new Error('EUR rate out of bounds');
    }

    let usdRate: number | null = null;
    const usdObj = data?.Valute?.USD;
    if (usdObj && typeof usdObj.Value === 'number') {
      const usdNominal =
        typeof usdObj.Nominal === 'number' && usdObj.Nominal > 0 ? usdObj.Nominal : 1;
      const calcUsd = round2(usdObj.Value / usdNominal);
      if (calcUsd > 0) usdRate = calcUsd;
    }

    const cbrDate =
      typeof data?.Date === 'string' && data.Date.trim()
        ? data.Date
        : new Date().toISOString();

    return {
      eurRate,
      usdRate,
      cbrDate,
      syncedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timer);
  }
}

export function formatCbrDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatSyncDateTime(iso: string | null): string {
  if (!iso) return 'Ещё не обновлялся';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
