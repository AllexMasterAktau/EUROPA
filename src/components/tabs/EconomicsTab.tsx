import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  RotateCcw,
  Printer,
  ArrowRightCircle,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { CurrencyState, EconomicsInput, TerminalConfig } from '../../types/terminal';
import {
  calculateEconomics,
  formatMoneyEur,
  formatMoneyRub,
  formatNumber,
  formatPercent,
} from '../../utils/calculations';
import {
  EUR_RATE_MAX,
  EUR_RATE_MIN,
  round2,
  validateEurRate,
} from '../../utils/currency';

interface EconomicsTabProps {
  config: TerminalConfig;
  input: EconomicsInput;
  currency: CurrencyState;
  syncLoading: boolean;
  onSyncCbr: () => void;
  onChangeCurrency: (next: CurrencyState) => void;
  onChange: (next: EconomicsInput) => void;
  onReset: () => void;
  onTransferToBrief: (summary: {
    budgetText: string;
    channelIsMp: boolean;
    unitCostRub: number;
    savingsRub: number;
    netMarginPct: number;
  }) => void;
  onPrint: () => void;
}

interface NumFieldProps {
  id: string;
  label: string;
  unit: string;
  value: number;
  step?: string;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
  presets?: number[];
  presetSuffix?: string;
  error?: string;
}

const NumField: React.FC<NumFieldProps> = ({
  id,
  label,
  unit,
  value,
  step = '1',
  min = 0,
  max,
  onChange,
  presets,
  presetSuffix = '',
  error,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(min, max !== undefined ? Math.min(max, parsed) : parsed);
    onChange(clamped);
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-1">
        <label htmlFor={id} className="text-xs font-medium text-[#1C1917]">
          {label}
        </label>
        <span className="text-xs text-[#57534E] shrink-0">{unit}</span>
      </div>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={handleChange}
        className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-num text-[#1C1917] bg-[#F7F5F2] focus:bg-white focus:outline-none transition-colors ${
          error ? 'border-[#BE123C]' : 'border-[#E5E0D8] focus:border-[#284B55]'
        }`}
      />
      {presets && presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={`px-2 py-0.5 rounded text-xs font-mono-num border transition-colors ${
                value === p
                  ? 'bg-[#284B55] text-white border-[#284B55]'
                  : 'bg-white text-[#57534E] border-[#E5E0D8] hover:text-[#1C1917]'
              }`}
            >
              {formatNumber(p)} {presetSuffix}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="text-xs text-[#BE123C] mt-1" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export const EconomicsTab: React.FC<EconomicsTabProps> = ({
  input,
  currency,
  syncLoading,
  onSyncCbr,
  onChangeCurrency,
  onChange,
  onReset,
  onTransferToBrief,
  onPrint,
}) => {
  const res = calculateEconomics(input);
  const [eurDraft, setEurDraft] = useState<string>(String(input.eurRate));
  const [eurFieldError, setEurFieldError] = useState<string | undefined>(undefined);

  useEffect(() => {
    setEurDraft(String(input.eurRate));
    setEurFieldError(undefined);
  }, [input.eurRate]);

  const handleEurRateChange = (raw: string) => {
    setEurDraft(raw);
    const normalized = raw.replace(',', '.').trim();
    if (!normalized) {
      setEurFieldError('Введите курс EUR/RUB');
      return;
    }
    const parsed = Number(normalized);
    const err = validateEurRate(Number.isFinite(parsed) ? parsed : null);
    setEurFieldError(err);
    if (!err) {
      const nextRate = round2(parsed);
      onChangeCurrency({
        ...currency,
        mode: 'manual',
        manualEurRate: nextRate,
      });
      onChange({ ...input, eurRate: nextRate });
    }
  };

  const chartComparisonData = [
    {
      name: 'Фабрика (РФ)',
      value: Math.round(res.landedUnitRub * 100) / 100,
      fill: '#284B55',
    },
    {
      name: 'Опт РФ',
      value: Math.round(input.wholesalePriceRub * 100) / 100,
      fill: '#B85C38',
    },
    {
      name: 'Розница',
      value: Math.round(input.retailPriceRub * 100) / 100,
      fill: '#57534E',
    },
  ];

  const chartUnitBreakdown = [
    {
      name: 'Закупка €',
      value: Math.round(res.factoryUnitRub * 100) / 100,
      fill: '#284B55',
    },
    {
      name: 'Логист.+ЧЗ',
      value: Math.round((input.logisticsPerUnitRub + input.customsPerUnitRub) * 100) / 100,
      fill: '#64748B',
    },
    ...(input.salesMode === 'marketplace'
      ? [
          {
            name: 'Комиссия МП',
            value: Math.round(res.mpCommissionRubPerUnit * 100) / 100,
            fill: '#B45309',
          },
          {
            name: 'Лог.+возвр.',
            value:
              Math.round((res.mpLogisticsRubPerUnit + res.returnsRubPerUnit) * 100) /
              100,
            fill: '#D97706',
          },
        ]
      : []),
    {
      name: 'Налог УСН',
      value: Math.round(res.usnTaxRubPerUnit * 100) / 100,
      fill: '#78716C',
    },
    {
      name: 'Чист. приб.',
      value: Math.max(0, Math.round(res.netProfitPerUnitRub * 100) / 100),
      fill: '#047857',
    },
  ];

  const qtyError = input.quantity < 1 ? 'Минимум 1 шт.' : undefined;

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* 65% left inputs / 35% right sticky summary */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] gap-5 items-start">
        {/* Left column: Inputs & Charts */}
        <div className="space-y-5 min-w-0">
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-5 print-card">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E0D8]">
              <div>
                <h2 className="text-base font-semibold text-[#1C1917]">
                  Параметры закупки и канала сбыта
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Сравнение прямой поставки с фабрики против оптового закупа в РФ
                </p>
              </div>
              <button
                type="button"
                onClick={onReset}
                className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E0D8] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сбросить к примеру</span>
              </button>
            </div>

            {/* Factory price mode toggle */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#1C1917]">
                  Режим ввода цены фабрики
                </span>
                <div className="inline-flex bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ ...input, factoryPriceMode: 'discounted' })
                    }
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      input.factoryPriceMode === 'discounted'
                        ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Уже со скидкой
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...input, factoryPriceMode: 'base' })}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      input.factoryPriceMode === 'base'
                        ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Базовая цена до скидки
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <label
                      htmlFor="econ-eur-rate"
                      className="text-xs font-medium text-[#1C1917]"
                    >
                      Курс EUR/RUB
                    </label>
                    <span className="text-xs text-[#57534E] shrink-0">
                      ₽ ({currency.mode === 'auto' ? 'Авто ЦБ' : 'Вручную'})
                    </span>
                  </div>
                  <input
                    id="econ-eur-rate"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min={EUR_RATE_MIN}
                    max={EUR_RATE_MAX}
                    value={eurDraft}
                    onChange={(e) => handleEurRateChange(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-sm font-mono-num text-[#1C1917] bg-[#F7F5F2] focus:bg-white focus:outline-none transition-colors ${
                      eurFieldError
                        ? 'border-[#BE123C]'
                        : 'border-[#E5E0D8] focus:border-[#284B55]'
                    }`}
                  />
                  {eurFieldError && (
                    <p className="text-xs text-[#BE123C] mt-1" role="alert">
                      {eurFieldError}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    {currency.mode === 'manual' ? (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCurrency({ ...currency, mode: 'auto' })
                        }
                        className="px-2 py-0.5 rounded text-xs border border-[#E5E0D8] bg-white text-[#284B55] hover:bg-[#F7F5F2] transition-colors"
                      >
                        Вернуть ЦБ РФ
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onSyncCbr}
                        disabled={syncLoading}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border border-[#E5E0D8] bg-white text-[#284B55] hover:bg-[#F7F5F2] transition-colors disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`w-3 h-3 ${syncLoading ? 'animate-spin' : ''}`}
                        />
                        <span>Обновить ЦБ</span>
                      </button>
                    )}
                  </div>
                </div>

                {input.factoryPriceMode === 'discounted' ? (
                  <NumField
                    id="econ-factory-eur"
                    label="Цена фабрики со скидкой"
                    unit="€/шт."
                    step="0.1"
                    min={0.01}
                    value={input.factoryPriceEur}
                    onChange={(v) => onChange({ ...input, factoryPriceEur: v })}
                  />
                ) : (
                  <>
                    <NumField
                      id="econ-base-eur"
                      label="Базовая цена прайса"
                      unit="€/шт."
                      step="0.1"
                      min={0.01}
                      value={input.baseFactoryPriceEur}
                      onChange={(v) => onChange({ ...input, baseFactoryPriceEur: v })}
                    />
                    <NumField
                      id="econ-discount-pct"
                      label="Заводская скидка"
                      unit="% (50–70%)"
                      step="1"
                      min={0}
                      max={95}
                      value={input.factoryDiscountPct}
                      onChange={(v) => onChange({ ...input, factoryDiscountPct: v })}
                      presets={[50, 60, 70]}
                      presetSuffix="%"
                    />
                  </>
                )}

                <NumField
                  id="econ-qty"
                  label="Объём партии"
                  unit="шт."
                  step="50"
                  min={1}
                  value={input.quantity}
                  onChange={(v) => onChange({ ...input, quantity: Math.round(v) })}
                  error={qtyError}
                />
              </div>

              {input.factoryPriceMode === 'base' && (
                <div className="text-xs text-[#57534E] bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg px-3 py-2">
                  Итоговая отпускная цена фабрики с учётом скидки{' '}
                  <span className="font-mono-num font-semibold text-[#1C1917]">
                    {formatPercent(input.factoryDiscountPct, 0)}
                  </span>
                  :{' '}
                  <span className="font-mono-num font-semibold text-[#284B55]">
                    {formatMoneyEur(res.effectiveFactoryEur, 2)}/шт.
                  </span>
                </div>
              )}
            </div>

            {/* Delivery, Customs & Russian Wholesale */}
            <div className="pt-4 border-t border-[#E5E0D8] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <NumField
                id="econ-logistics"
                label="Логистика до РФ"
                unit="₽/шт."
                step="1"
                min={0}
                value={input.logisticsPerUnitRub}
                onChange={(v) => onChange({ ...input, logisticsPerUnitRub: v })}
              />

              <NumField
                id="econ-customs"
                label="Таможня, декларации, ЧЗ"
                unit="₽/шт."
                step="1"
                min={0}
                value={input.customsPerUnitRub}
                onChange={(v) => onChange({ ...input, customsPerUnitRub: v })}
              />

              <NumField
                id="econ-wholesale"
                label="Цена у оптовика в РФ"
                unit="₽/шт."
                step="10"
                min={0}
                value={input.wholesalePriceRub}
                onChange={(v) => onChange({ ...input, wholesalePriceRub: v })}
                presets={[800, 850]}
                presetSuffix="₽"
              />
            </div>

            {/* Sales channel & retail */}
            <div className="pt-4 border-t border-[#E5E0D8] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#1C1917]">
                  Канал реализации партии
                </span>
                <div className="inline-flex bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => onChange({ ...input, salesMode: 'wholesale' })}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      input.salesMode === 'wholesale'
                        ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Опт / Магазин
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...input, salesMode: 'marketplace' })}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      input.salesMode === 'marketplace'
                        ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    WB / Ozon
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <NumField
                  id="econ-retail"
                  label="Розничная цена продажи"
                  unit="₽/шт."
                  step="50"
                  min={0}
                  value={input.retailPriceRub}
                  onChange={(v) => onChange({ ...input, retailPriceRub: v })}
                  presets={[1650, 1700]}
                  presetSuffix="₽"
                />

                <NumField
                  id="econ-usn"
                  label="Налог УСН"
                  unit="%"
                  step="1"
                  min={0}
                  max={50}
                  value={input.usnTaxPct}
                  onChange={(v) => onChange({ ...input, usnTaxPct: v })}
                />

                {input.salesMode === 'marketplace' && (
                  <>
                    <NumField
                      id="econ-mp-comm"
                      label="Комиссия МП (WB/Ozon)"
                      unit="%"
                      step="1"
                      min={0}
                      max={80}
                      value={input.mpCommissionPct}
                      onChange={(v) => onChange({ ...input, mpCommissionPct: v })}
                    />

                    <NumField
                      id="econ-mp-log"
                      label="Логистика и хранение МП"
                      unit="₽/шт."
                      step="5"
                      min={0}
                      value={input.mpLogisticsRub}
                      onChange={(v) => onChange({ ...input, mpLogisticsRub: v })}
                    />

                    <NumField
                      id="econ-returns"
                      label="Резерв на возвраты"
                      unit="%"
                      step="0.5"
                      min={0}
                      max={50}
                      value={input.returnsReservePct}
                      onChange={(v) => onChange({ ...input, returnsReservePct: v })}
                    />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 2 Compact Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 print-card">
              <h3 className="text-xs font-semibold text-[#1C1917] mb-3">
                Сравнение цены 1 шт. (₽)
              </h3>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartComparisonData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#57534E', fontSize: '0.7rem' }}
                      axisLine={{ stroke: '#E5E0D8' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#57534E', fontSize: '0.7rem' }}
                      axisLine={false}
                      tickLine={false}
                      width={52}
                    />
                    <Tooltip
                      formatter={(val) => [formatMoneyRub(Number(val ?? 0), 2), 'Цена']}
                      contentStyle={{
                        borderRadius: 8,
                        borderColor: '#E5E0D8',
                        fontSize: '0.75rem',
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44}>
                      {chartComparisonData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 print-card">
              <h3 className="text-xs font-semibold text-[#1C1917] mb-3">
                Структура себестоимости и расходов на 1 шт. (₽)
              </h3>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartUnitBreakdown}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#57534E', fontSize: '0.68rem' }}
                      axisLine={{ stroke: '#E5E0D8' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#57534E', fontSize: '0.7rem' }}
                      axisLine={false}
                      tickLine={false}
                      width={52}
                    />
                    <Tooltip
                      formatter={(val) => [formatMoneyRub(Number(val ?? 0), 2), 'Сумма']}
                      contentStyle={{
                        borderRadius: 8,
                        borderColor: '#E5E0D8',
                        fontSize: '0.75rem',
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36}>
                      {chartUnitBreakdown.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right column (35%): Sticky Summary Panel */}
        <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto space-y-4 min-w-0">
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4 print-card">
            <div className="pb-3 border-b border-[#E5E0D8]">
              <h2 className="text-base font-semibold text-[#1C1917]">
                Итоги расчёта экономики
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                Партия {formatNumber(input.quantity)} шт. · {input.salesMode === 'marketplace' ? 'WB / Ozon' : 'Опт / Магазин'}
              </p>
            </div>

            {/* Unit Cost Comparison */}
            <div className="space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[#57534E]">Себестоимость 1 шт. (в РФ)</span>
                <span className="font-mono-num text-base font-bold text-[#1C1917]">
                  {formatMoneyRub(res.landedUnitRub, 2)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-[#57534E]">Цена у оптовика РФ</span>
                <span className="font-mono-num text-[#57534E]">
                  {formatMoneyRub(input.wholesalePriceRub, 2)}
                </span>
              </div>
            </div>

            {/* Batch Budget & Min Order Indicator */}
            <div className="pt-3 border-t border-[#E5E0D8] space-y-2">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-[#57534E]">Бюджет на партию (в РФ)</span>
                <span className="font-mono-num font-semibold text-[#1C1917]">
                  {formatMoneyRub(res.batchCostRub)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-[#57534E]">Закуп на фабрике (EXW)</span>
                <span className="font-mono-num font-medium text-[#284B55]">
                  {formatMoneyEur(res.batchPurchaseEur)}
                </span>
              </div>

              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                  res.meetsMinOrder
                    ? 'bg-[#047857]/10 text-[#047857]'
                    : 'bg-[#B45309]/10 text-[#B45309]'
                }`}
              >
                {res.meetsMinOrder ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {res.meetsMinOrder
                    ? 'Соответствует мин. заказу фабрики (≥ 700 €)'
                    : 'Ниже мин. порога фабрики 700 € — увеличьте партию'}
                </span>
              </div>
            </div>

            {/* Wholesale Savings */}
            <div className="pt-3 border-t border-[#E5E0D8] space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-[#57534E]">Экономия против опта РФ</span>
                <span
                  className={`font-mono-num text-base font-bold ${
                    res.savingsVsWholesaleRub >= 0 ? 'text-[#047857]' : 'text-[#BE123C]'
                  }`}
                >
                  {formatMoneyRub(res.savingsVsWholesaleRub)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-[#57534E]">Кратность выгоды</span>
                <span className="font-mono-num font-semibold text-[#B85C38]">
                  в {res.advantageMultiplier.toFixed(2).replace('.', ',')} раза дешевле опта
                </span>
              </div>
            </div>

            {/* Gross vs Net Profit */}
            <div className="pt-3 border-t border-[#E5E0D8] space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-[#57534E]">
                  {input.salesMode === 'marketplace'
                    ? 'Валовая разница до расходов МП'
                    : 'Валовая разница до налога'}
                </span>
                <span className="font-mono-num font-semibold text-[#1C1917]">
                  {formatMoneyRub(res.grossDifferenceRub)}
                </span>
              </div>

              <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-3 space-y-1.5">
                <div className="text-xs text-[#57534E]">
                  {input.salesMode === 'marketplace'
                    ? 'Реальная чистая прибыль (после комиссий, логистики МП, возвратов и налога)'
                    : 'Чистая прибыль (после налога УСН)'}
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-mono-num text-xl font-bold ${
                      res.netProfitBatchRub > 0 ? 'text-[#047857]' : 'text-[#BE123C]'
                    }`}
                  >
                    {formatMoneyRub(res.netProfitBatchRub)}
                  </span>
                  <span
                    className={`font-mono-num text-sm font-semibold ${
                      res.netMarginPct >= 15
                        ? 'text-[#047857]'
                        : res.netMarginPct > 0
                          ? 'text-[#B45309]'
                          : 'text-[#BE123C]'
                    }`}
                  >
                    маржа {formatPercent(res.netMarginPct)}
                  </span>
                </div>
                <div className="text-xs font-mono-num text-[#57534E]">
                  {formatMoneyRub(res.netProfitPerUnitRub, 2)} / шт.
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-2 text-xs pt-1">
                <span className="text-[#57534E]">Точка безубыточности партии</span>
                <span className="font-mono-num font-semibold text-[#1C1917]">
                  {res.breakEvenUnits !== null
                    ? `${formatNumber(res.breakEvenUnits)} шт. из ${formatNumber(input.quantity)}`
                    : 'Убыточно при текущих расходах'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="no-print pt-3 border-t border-[#E5E0D8] space-y-2">
              <button
                type="button"
                onClick={() =>
                  onTransferToBrief({
                    budgetText: `${formatMoneyEur(res.batchPurchaseEur)} (${formatMoneyRub(res.batchCostRub)} в РФ)`,
                    channelIsMp: input.salesMode === 'marketplace',
                    unitCostRub: res.landedUnitRub,
                    savingsRub: res.savingsVsWholesaleRub,
                    netMarginPct: res.netMarginPct,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#B85C38] hover:bg-[#a14e2e] text-white text-sm font-medium transition-colors whitespace-nowrap"
              >
                <ArrowRightCircle className="w-4 h-4 shrink-0" />
                <span>Перенести в бриф «ЕВРОПА»</span>
              </button>

              <button
                type="button"
                onClick={onPrint}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-[#1C1917] text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Printer className="w-4 h-4 text-[#284B55] shrink-0" />
                <span>Печать / PDF</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile bottom sticky summary bar (kept <= 15% of mobile viewport height) */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5E0D8] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-[#57534E] truncate">
            Себест. {formatMoneyRub(res.landedUnitRub, 2)} · Прибыль
          </div>
          <div className="font-mono-num text-sm font-bold text-[#047857] truncate">
            {formatMoneyRub(res.netProfitBatchRub)} ({formatPercent(res.netMarginPct)})
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onTransferToBrief({
              budgetText: `${formatMoneyEur(res.batchPurchaseEur)} (${formatMoneyRub(res.batchCostRub)} в РФ)`,
              channelIsMp: input.salesMode === 'marketplace',
              unitCostRub: res.landedUnitRub,
              savingsRub: res.savingsVsWholesaleRub,
              netMarginPct: res.netMarginPct,
            })
          }
          className="px-3.5 py-2 rounded-lg bg-[#B85C38] text-white text-xs font-medium whitespace-nowrap shrink-0"
        >
          В бриф
        </button>
      </div>
    </div>
  );
};
