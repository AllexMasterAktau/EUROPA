import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Menu,
  Printer,
  RefreshCw,
} from 'lucide-react';
import {
  CurrencyMode,
  CurrencyState,
  FONT_STEP_MAX,
  FONT_STEP_MIN,
  FONT_STEP_PX,
  FontStep,
  TabId,
} from '../types/terminal';
import { formatNumber } from '../utils/calculations';
import {
  EUR_RATE_MAX,
  EUR_RATE_MIN,
  formatCbrDate,
  formatSyncDateTime,
  validateEurRate,
} from '../utils/currency';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  activeTab: TabId;
  eurRate: number;
  currency: CurrencyState;
  fallbackEurRate: number;
  syncLoading: boolean;
  syncError: string | null;
  onSyncCbr: () => void;
  onChangeCurrency: (next: CurrencyState) => void;
  fontStep: FontStep;
  onChangeFontStep: (step: FontStep) => void;
  onPrint: () => void;
  onOpenMobileMenu: () => void;
  logoUrl: string;
  subtitle: string;
  onSecretTrigger: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  eurRate,
  currency,
  fallbackEurRate,
  syncLoading,
  syncError,
  onSyncCbr,
  onChangeCurrency,
  fontStep,
  onChangeFontStep,
  onPrint,
  onOpenMobileMenu,
  logoUrl,
  subtitle,
  onSecretTrigger,
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [manualDraft, setManualDraft] = useState<string>(
    String(currency.manualEurRate).replace('.', ',')
  );
  const [manualError, setManualError] = useState<string | undefined>(undefined);
  const popoverWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setManualDraft(String(currency.manualEurRate));
    setManualError(undefined);
  }, [currency.manualEurRate]);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        popoverWrapRef.current &&
        !popoverWrapRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [popoverOpen]);

  const currentTitle =
    activeTab === 'admin'
      ? 'Настройки терминала'
      : NAV_ITEMS.find((t) => t.id === activeTab)?.label || 'Главная';

  const currentPx = FONT_STEP_PX[fontStep];
  const currentPct = Math.round((currentPx / 16) * 100);

  const handleModeSwitch = (mode: CurrencyMode) => {
    if (mode === 'manual' && currency.mode === 'auto') {
      const seed = currency.cbrEurRate ?? fallbackEurRate;
      setManualDraft(String(seed));
      setManualError(undefined);
      onChangeCurrency({
        ...currency,
        mode: 'manual',
        manualEurRate: seed,
      });
    } else {
      onChangeCurrency({ ...currency, mode });
    }
  };

  const handleManualInputChange = (raw: string) => {
    setManualDraft(raw);
    const normalized = raw.replace(',', '.').trim();
    if (!normalized) {
      setManualError('Введите курс EUR/RUB');
      return;
    }
    const parsed = Number(normalized);
    const err = validateEurRate(Number.isFinite(parsed) ? parsed : null);
    setManualError(err);
    if (!err) {
      onChangeCurrency({
        ...currency,
        mode: 'manual',
        manualEurRate: Math.round(parsed * 100) / 100,
      });
    }
  };

  const modeBadgeLabel =
    currency.mode === 'manual'
      ? 'Вручную'
      : currency.conversionMarkupPct > 0
        ? `ЦБ РФ +${formatNumber(currency.conversionMarkupPct, 1)}%`
        : 'ЦБ РФ';

  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-[#E5E0D8] min-h-[3.5rem] lg:min-h-[4rem] h-auto py-2 px-4 lg:px-6 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
      {/* Left zone: Mobile menu + Logo OR Desktop page title */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1.5 rounded-lg text-[#1C1917] hover:bg-[#F7F5F2] shrink-0"
          aria-label="Открыть меню"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden shrink-0">
          <BrandLogo
            logoUrl={logoUrl}
            subtitle={subtitle}
            collapsed
            onSecretTrigger={onSecretTrigger}
          />
        </div>

        <h1 className="text-base lg:text-lg font-semibold text-[#1C1917] truncate">
          {currentTitle}
        </h1>
      </div>

      {/* Right zone: Currency badge/popover + 7-step Font scale + PDF export */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Clickable Currency Badge + Refresh + Popover */}
        <div ref={popoverWrapRef} className="relative flex items-center shrink-0">
          <div className="flex items-center rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] overflow-hidden">
            <button
              type="button"
              onClick={() => setPopoverOpen((v) => !v)}
              aria-expanded={popoverOpen}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs hover:bg-white transition-colors whitespace-nowrap shrink-0"
              title="Настройка курса EUR/RUB"
            >
              <span className="font-mono-num font-semibold text-[#1C1917]">
                EUR: {formatNumber(eurRate, 2)} ₽
              </span>
              <span className="hidden sm:inline text-[#57534E]">·</span>
              <span
                className={`hidden sm:inline font-medium ${
                  currency.mode === 'manual' ? 'text-[#B85C38]' : 'text-[#284B55]'
                }`}
              >
                {modeBadgeLabel}
              </span>
              {syncError && (
                <AlertTriangle
                  className="w-3.5 h-3.5 text-[#B45309] shrink-0"
                  aria-label={syncError}
                />
              )}
              <ChevronDown className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onSyncCbr}
              disabled={syncLoading}
              title="Обновить курс ЦБ"
              aria-label="Обновить курс ЦБ"
              className="px-2 py-1.5 border-l border-[#E5E0D8] text-[#284B55] hover:bg-white transition-colors disabled:opacity-60 shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          {popoverOpen && (
            <div
              role="dialog"
              aria-label="Настройка курса EUR/RUB"
              className="absolute right-0 top-full mt-2 w-[21rem] max-w-[calc(100vw-2rem)] bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-3.5 z-50 shadow-sm"
            >
              <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[#E5E0D8]">
                <span className="text-sm font-semibold text-[#1C1917]">
                  Курс расчёта EUR/RUB
                </span>
                <span className="font-mono-num text-sm font-bold text-[#284B55]">
                  {formatNumber(eurRate, 2)} ₽
                </span>
              </div>

              {/* Mode toggle */}
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#F7F5F2] border border-[#E5E0D8]">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('auto')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    currency.mode === 'auto'
                      ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Авто (ЦБ РФ)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('manual')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    currency.mode === 'manual'
                      ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Вручную
                </button>
              </div>

              {currency.mode === 'auto' ? (
                <div className="space-y-3">
                  <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#57534E]">Официальный курс EUR (ЦБ):</span>
                      <span className="font-mono-num font-semibold text-[#1C1917]">
                        {currency.cbrEurRate !== null
                          ? `${formatNumber(currency.cbrEurRate, 2)} ₽`
                          : `${formatNumber(fallbackEurRate, 2)} ₽ (резерв)`}
                      </span>
                    </div>
                    {currency.cbrUsdRate !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#57534E]">Справочно USD (ЦБ):</span>
                        <span className="font-mono-num text-[#1C1917]">
                          {formatNumber(currency.cbrUsdRate, 2)} ₽
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-[#57534E]">Дата курса ЦБ РФ:</span>
                      <span className="font-mono-num text-[#1C1917]">
                        {formatCbrDate(currency.cbrDate)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#57534E]">Синхронизация:</span>
                      <span className="font-mono-num text-[#57534E]">
                        {formatSyncDateTime(currency.lastSyncedAt)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <label
                        htmlFor="hdr-markup"
                        className="text-xs font-medium text-[#1C1917]"
                      >
                        Наценка на конвертацию / агента
                      </label>
                      <span className="text-xs text-[#57534E]">%</span>
                    </div>
                    <input
                      id="hdr-markup"
                      type="number"
                      min={0}
                      max={50}
                      step="0.5"
                      value={currency.conversionMarkupPct}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const val = raw === '' ? 0 : parseFloat(raw);
                        if (!Number.isFinite(val)) return;
                        onChangeCurrency({
                          ...currency,
                          conversionMarkupPct: Math.min(50, Math.max(0, val)),
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm font-mono-num"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="hdr-manual-rate"
                      className="text-xs font-medium text-[#1C1917]"
                    >
                      Ручной курс EUR/RUB
                    </label>
                    <span className="text-xs text-[#57534E]">
                      {EUR_RATE_MIN}–{EUR_RATE_MAX} ₽
                    </span>
                  </div>
                  <input
                    id="hdr-manual-rate"
                    type="number"
                    inputMode="decimal"
                    min={EUR_RATE_MIN}
                    max={EUR_RATE_MAX}
                    step="0.1"
                    value={manualDraft}
                    onChange={(e) => handleManualInputChange(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-lg border bg-[#F7F5F2] focus:bg-white focus:outline-none text-sm font-mono-num ${
                      manualError
                        ? 'border-[#BE123C]'
                        : 'border-[#E5E0D8] focus:border-[#284B55]'
                    }`}
                  />
                  {manualError && (
                    <p className="text-xs text-[#BE123C]" role="alert">
                      {manualError}
                    </p>
                  )}
                  <p className="text-xs text-[#57534E]">
                    Автообновление ЦБ не перезаписывает ручной курс, пока выбран этот режим.
                  </p>
                </div>
              )}

              {syncError && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#B45309]/10 border border-[#B45309]/25 text-xs text-[#B45309]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{syncError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={onSyncCbr}
                disabled={syncLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#284B55] hover:bg-[#1f3c44] text-white text-xs font-medium transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`}
                />
                <span>{syncLoading ? 'Загрузка курса ЦБ...' : 'Обновить сейчас'}</span>
              </button>
            </div>
          )}
        </div>

        {/* 7-level font stepper: [ A- ] [ 119% ] [ A+ ] */}
        <div
          className="flex items-center bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-0.5 shrink-0"
          role="group"
          aria-label="Размер шрифта"
        >
          <button
            type="button"
            disabled={fontStep <= FONT_STEP_MIN}
            onClick={() =>
              onChangeFontStep(Math.max(FONT_STEP_MIN, fontStep - 1) as FontStep)
            }
            title="Уменьшить шрифт"
            aria-label="Уменьшить шрифт"
            className="px-2 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 text-[#1C1917] hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed"
          >
            A-
          </button>

          <button
            type="button"
            onClick={() => onChangeFontStep(0)}
            title={`Масштаб: ${currentPct}% (${currentPx}px, шаг ${fontStep > 0 ? `+${fontStep}` : fontStep}). Нажмите для сброса`}
            className="px-2 py-1 text-xs font-mono-num font-semibold text-[#284B55] hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 min-w-[3.1rem] text-center"
          >
            {currentPct}%
          </button>

          <button
            type="button"
            disabled={fontStep >= FONT_STEP_MAX}
            onClick={() =>
              onChangeFontStep(Math.min(FONT_STEP_MAX, fontStep + 1) as FontStep)
            }
            title="Увеличить шрифт"
            aria-label="Увеличить шрифт"
            className="px-2 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 text-[#1C1917] hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed"
          >
            A+
          </button>
        </div>

        <button
          type="button"
          onClick={onPrint}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-[#1C1917] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4 text-[#284B55] shrink-0" />
          <span className="hidden sm:inline">Экспорт в PDF</span>
          <span className="sm:hidden">PDF</span>
        </button>
      </div>
    </header>
  );
};
