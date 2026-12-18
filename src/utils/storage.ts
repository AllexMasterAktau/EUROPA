import {
  DEFAULT_BRIEF,
  DEFAULT_CONFIG,
  DEFAULT_QUICK_CALC,
  DEFAULT_READINESS,
  DEFAULT_SKUS,
  createEconomicsFromDefaults,
} from '../data/defaults';
import {
  BriefInput,
  CurrencyState,
  DefaultCalcParams,
  EconomicsInput,
  FontStep,
  QuickCalcState,
  ReadinessInput,
  SkuItem,
  TerminalConfig,
} from '../types/terminal';

const KEYS = {
  CONFIG: 'europa_terminal_config_v1',
  FONT_STEP: 'europa_font_step_v2',
  CURRENCY: 'europa_terminal_currency_v1',
  QUICK_CALC: 'europa_terminal_quick_calc_v1',
  ECONOMICS: 'europa_terminal_economics_v1',
  READINESS: 'europa_terminal_readiness_v1',
  SKUS: 'europa_terminal_skus_v1',
  BRIEF: 'europa_terminal_brief_v1',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object') return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadConfig(): TerminalConfig {
  const parsed = safeReadJson<Partial<TerminalConfig>>(KEYS.CONFIG, {});
  const mergedMessengers = {
    ...DEFAULT_CONFIG.messengers,
    ...(parsed.messengers || {}),
  };
  if (mergedMessengers.telegramUsername === 'alina_europa_b2b') {
    mergedMessengers.telegramUsername = DEFAULT_CONFIG.messengers.telegramUsername;
  }
  const mergedProfile = {
    ...DEFAULT_CONFIG.profile,
    ...(parsed.profile || {}),
  };
  if (!mergedProfile.photoUrl) {
    mergedProfile.photoUrl = DEFAULT_CONFIG.profile.photoUrl;
  }
  return {
    profile: mergedProfile,
    messengers: mergedMessengers,
    defaults: { ...DEFAULT_CONFIG.defaults, ...(parsed.defaults || {}) },
    faq:
      Array.isArray(parsed.faq) && parsed.faq.length > 0
        ? parsed.faq
        : DEFAULT_CONFIG.faq,
    adminPin:
      typeof parsed.adminPin === 'string' && parsed.adminPin.trim().length >= 4
        ? parsed.adminPin.trim()
        : DEFAULT_CONFIG.adminPin,
  };
}

export function saveConfig(config: TerminalConfig): void {
  safeWriteJson(KEYS.CONFIG, config);
}

export function loadFontStep(): FontStep {
  try {
    const raw = localStorage.getItem(KEYS.FONT_STEP);
    if (raw === null) return 0;
    const num = Number(raw);
    if (Number.isInteger(num) && num >= -3 && num <= 3) {
      return num as FontStep;
    }
    return 0;
  } catch {
    return 0;
  }
}

export function saveFontStep(step: FontStep): void {
  try {
    localStorage.setItem(KEYS.FONT_STEP, String(step));
  } catch {
    // Ignore
  }
}

export function createDefaultCurrencyState(
  defaults: DefaultCalcParams
): CurrencyState {
  return {
    mode: defaults.defaultCurrencyMode || 'auto',
    cbrEurRate: null,
    cbrUsdRate: null,
    cbrDate: null,
    lastSyncedAt: null,
    manualEurRate: defaults.eurRate || 94.0,
    conversionMarkupPct: defaults.defaultConversionMarkupPct ?? 0,
  };
}

export function loadCurrencyState(defaults: DefaultCalcParams): CurrencyState {
  const base = createDefaultCurrencyState(defaults);
  const parsed = safeReadJson<Partial<CurrencyState>>(KEYS.CURRENCY, {});
  return {
    mode:
      parsed.mode === 'auto' || parsed.mode === 'manual' ? parsed.mode : base.mode,
    cbrEurRate:
      typeof parsed.cbrEurRate === 'number' && Number.isFinite(parsed.cbrEurRate)
        ? parsed.cbrEurRate
        : null,
    cbrUsdRate:
      typeof parsed.cbrUsdRate === 'number' && Number.isFinite(parsed.cbrUsdRate)
        ? parsed.cbrUsdRate
        : null,
    cbrDate: typeof parsed.cbrDate === 'string' ? parsed.cbrDate : null,
    lastSyncedAt:
      typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    manualEurRate:
      typeof parsed.manualEurRate === 'number' &&
      Number.isFinite(parsed.manualEurRate) &&
      parsed.manualEurRate >= 50 &&
      parsed.manualEurRate <= 300
        ? parsed.manualEurRate
        : base.manualEurRate,
    conversionMarkupPct:
      typeof parsed.conversionMarkupPct === 'number' &&
      Number.isFinite(parsed.conversionMarkupPct) &&
      parsed.conversionMarkupPct >= 0
        ? parsed.conversionMarkupPct
        : base.conversionMarkupPct,
  };
}

export function saveCurrencyState(state: CurrencyState): void {
  safeWriteJson(KEYS.CURRENCY, state);
}

export function loadQuickCalc(): QuickCalcState {
  const parsed = safeReadJson<Partial<QuickCalcState>>(KEYS.QUICK_CALC, {});
  return {
    channel: parsed.channel || DEFAULT_QUICK_CALC.channel,
    budgetEur:
      typeof parsed.budgetEur === 'number' && Number.isFinite(parsed.budgetEur)
        ? parsed.budgetEur
        : DEFAULT_QUICK_CALC.budgetEur,
  };
}

export function saveQuickCalc(state: QuickCalcState): void {
  safeWriteJson(KEYS.QUICK_CALC, state);
}

export function loadEconomics(defaults: TerminalConfig['defaults']): EconomicsInput {
  const base = createEconomicsFromDefaults(defaults);
  const parsed = safeReadJson<Partial<EconomicsInput>>(KEYS.ECONOMICS, {});
  return { ...base, ...parsed };
}

export function saveEconomics(state: EconomicsInput): void {
  safeWriteJson(KEYS.ECONOMICS, state);
}

export function loadReadiness(): ReadinessInput {
  const parsed = safeReadJson<Partial<ReadinessInput>>(KEYS.READINESS, {});
  return { ...DEFAULT_READINESS, ...parsed };
}

export function saveReadiness(state: ReadinessInput): void {
  safeWriteJson(KEYS.READINESS, state);
}

export function loadSkus(): SkuItem[] {
  try {
    const raw = localStorage.getItem(KEYS.SKUS);
    if (!raw) return DEFAULT_SKUS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_SKUS;
    return parsed.filter(
      (item): item is SkuItem =>
        Boolean(item) && typeof item.id === 'string' && typeof item.name === 'string'
    );
  } catch {
    return DEFAULT_SKUS;
  }
}

export function saveSkus(skus: SkuItem[]): void {
  safeWriteJson(KEYS.SKUS, skus);
}

export function loadBrief(): BriefInput {
  const parsed = safeReadJson<Partial<BriefInput>>(KEYS.BRIEF, {});
  return {
    ...DEFAULT_BRIEF,
    ...parsed,
    countries: Array.isArray(parsed.countries)
      ? parsed.countries
      : DEFAULT_BRIEF.countries,
  };
}

export function saveBrief(brief: BriefInput): void {
  safeWriteJson(KEYS.BRIEF, brief);
}

export function resetAllTerminalData(): void {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}

export function exportConfigJson(config: TerminalConfig): void {
  const blob = new Blob([JSON.stringify(config, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `europa-terminal-config-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildWhatsappUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  const cleanPhone = digits || '79000000000';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function buildTelegramUrl(usernameOrUrl: string, text: string): string {
  const raw = (usernameOrUrl || '').trim();
  const extracted = raw
    .replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0]
    .trim();
  const cleanUser = extracted || 'Alina_Pryakhina';
  return `https://t.me/${cleanUser}?text=${encodeURIComponent(text)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function exportSkusToCsv(skus: SkuItem[]): void {
  const header = [
    'Название SKU',
    'Категория',
    'Закупка EUR',
    'Розница RUB',
    'Комиссия МП %',
    'Логистика МП RUB',
    'Возвраты %',
    'Остаток шт',
  ].join(';');

  const rows = skus.map((s) =>
    [
      `"${(s.name || '').replace(/"/g, '""')}"`,
      `"${(s.category || '').replace(/"/g, '""')}"`,
      String(s.purchaseEur).replace('.', ','),
      String(s.retailRub),
      String(s.mpCommissionPct).replace('.', ','),
      String(s.mpLogisticsRub),
      String(s.returnsPct).replace('.', ','),
      String(s.stockQty),
    ].join(';')
  );

  const bom = '\uFEFF';
  const blob = new Blob([bom + [header, ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `europa-assortment-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseCsvToSkus(csvText: string): SkuItem[] {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const delimiter = lines[0].includes(';') ? ';' : ',';

  const splitRow = (row: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const toNum = (val: string, fallback: number): number => {
    const parsed = parseFloat((val || '').replace(',', '.').replace(/\s+/g, ''));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  };

  const parsed: SkuItem[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i]);
    if (!cols[0]) continue;
    parsed.push({
      id: `sku-imp-${Date.now()}-${i}`,
      name: cols[0],
      category: cols[1] || 'Косметика',
      purchaseEur: toNum(cols[2], 2.5),
      retailRub: toNum(cols[3], 1200),
      mpCommissionPct: toNum(cols[4], 25),
      mpLogisticsRub: toNum(cols[5], 100),
      returnsPct: toNum(cols[6], 5),
      stockQty: Math.round(toNum(cols[7], 100)),
    });
  }

  return parsed;
}
