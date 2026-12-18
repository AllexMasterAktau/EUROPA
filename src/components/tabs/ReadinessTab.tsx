import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  ArrowRightCircle,
} from 'lucide-react';
import {
  ReadinessInput,
  TerminalConfig,
  TrafficLight,
} from '../../types/terminal';
import {
  evaluateReadiness,
  formatMoneyEur,
  formatMoneyRub,
  formatPercent,
} from '../../utils/calculations';

interface ReadinessTabProps {
  config: TerminalConfig;
  input: ReadinessInput;
  onChange: (next: ReadinessInput) => void;
  onReset: () => void;
  onGoToBrief: (budgetText: string) => void;
}

const StatusBadge: React.FC<{ level: TrafficLight; label: string }> = ({
  level,
  label,
}) => {
  const styles: Record<TrafficLight, string> = {
    green: 'text-[#047857] bg-[#047857]/10 border-[#047857]/25',
    amber: 'text-[#B45309] bg-[#B45309]/10 border-[#B45309]/25',
    red: 'text-[#BE123C] bg-[#BE123C]/10 border-[#BE123C]/25',
  };

  const Icon =
    level === 'green' ? CheckCircle2 : level === 'amber' ? AlertTriangle : XCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${styles[level]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
};

export const ReadinessTab: React.FC<ReadinessTabProps> = ({
  config,
  input,
  onChange,
  onReset,
  onGoToBrief,
}) => {
  const evaluation = evaluateReadiness(input, config.defaults);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[44fr_56fr] gap-5 items-start">
        {/* Left: 6 Diagnostic Inputs */}
        <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4 print-card">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5E0D8]">
            <div>
              <h2 className="text-base font-semibold text-[#1C1917]">
                Потяну ли я старт?
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                6 параметров для оценки финансовой и операционной готовности к импорту
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="no-print inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2] shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Budget */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <label
                  htmlFor="ready-budget"
                  className="text-xs font-medium text-[#1C1917]"
                >
                  Доступный бюджет
                </label>
                <span className="text-[11px] text-[#57534E]">€</span>
              </div>
              <input
                id="ready-budget"
                type="number"
                min={0}
                step={100}
                value={input.budgetEur}
                onChange={(e) =>
                  onChange({
                    ...input,
                    budgetEur: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm font-mono-num"
              />
              <div className="text-[11px] font-mono-num text-[#57534E] mt-1">
                ≈ {formatMoneyRub(evaluation.budgetRub)} по курсу{' '}
                {config.defaults.eurRate.toFixed(2).replace('.', ',')} ₽
              </div>
            </div>

            {/* 2. Contingency reserve */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <label
                  htmlFor="ready-reserve"
                  className="text-xs font-medium text-[#1C1917]"
                >
                  Резерв на непредвиденное
                </label>
                <span className="text-[11px] text-[#57534E]">%</span>
              </div>
              <input
                id="ready-reserve"
                type="number"
                min={0}
                max={100}
                step={1}
                value={input.contingencyPct}
                onChange={(e) =>
                  onChange({
                    ...input,
                    contingencyPct: Math.min(
                      100,
                      Math.max(0, Number(e.target.value) || 0)
                    ),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm font-mono-num"
              />
              <div className="text-[11px] text-[#57534E] mt-1">
                Рекомендуемый коридор: 15–20%
              </div>
            </div>

            {/* 3. Turnover days */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <label
                  htmlFor="ready-turnover"
                  className="text-xs font-medium text-[#1C1917]"
                >
                  Срок оборачиваемости
                </label>
                <span className="text-[11px] text-[#57534E]">дней</span>
              </div>
              <input
                id="ready-turnover"
                type="number"
                min={1}
                max={365}
                step={5}
                value={input.turnoverDays}
                onChange={(e) =>
                  onChange({
                    ...input,
                    turnoverDays: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm font-mono-num"
              />
            </div>

            {/* 4. Shelf life */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <label
                  htmlFor="ready-shelf"
                  className="text-xs font-medium text-[#1C1917]"
                >
                  Остаточный срок годности
                </label>
                <span className="text-[11px] text-[#57534E]">мес.</span>
              </div>
              <input
                id="ready-shelf"
                type="number"
                min={1}
                max={60}
                step={1}
                value={input.shelfLifeMonths}
                onChange={(e) =>
                  onChange({
                    ...input,
                    shelfLifeMonths: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm font-mono-num"
              />
            </div>
          </div>

          {/* 5. Chestny ZNAK */}
          <div>
            <label
              htmlFor="ready-cz"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Готовность к маркировке «Честный знак»
            </label>
            <select
              id="ready-cz"
              value={input.chestnyZnakReady}
              onChange={(e) =>
                onChange({
                  ...input,
                  chestnyZnakReady: e.target.value as ReadinessInput['chestnyZnakReady'],
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm text-[#1C1917]"
            >
              <option value="ready">Личный кабинет и ЭЦП уже настроены</option>
              <option value="need_help">Нужна помощь подрядчика под ключ</option>
              <option value="not_ready">Пока не разбирались</option>
            </select>
          </div>

          {/* 6. Euro payment */}
          <div>
            <label
              htmlFor="ready-eur-pay"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Готовность к оплате инвойса в евро
            </label>
            <select
              id="ready-eur-pay"
              value={input.euroPaymentReady}
              onChange={(e) =>
                onChange({
                  ...input,
                  euroPaymentReady: e.target.value as ReadinessInput['euroPaymentReady'],
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm text-[#1C1917]"
            >
              <option value="ready">Есть собственный рабочий валютный канал</option>
              <option value="need_contractor">Оплата в рублях через агента команды</option>
              <option value="not_ready">Нет понимания, как оплатить в Европу</option>
            </select>
          </div>
        </div>

        {/* Right: 3-Contour Management Output */}
        <div className="space-y-4">
          {/* Contour 1: Budget numbers */}
          <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-3 print-card">
            <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[#E5E0D8]">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                Контур 1. Цифры и структура бюджета
              </h3>
              <span className="font-mono-num text-xs text-[#57534E]">
                {formatMoneyRub(evaluation.budgetRub)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
              <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-3">
                <div className="text-xs text-[#57534E]">На закупку фабрике</div>
                <div className="font-mono-num font-bold text-[#284B55] mt-1">
                  {formatMoneyEur(evaluation.netPurchaseCapacityEur)}
                </div>
                <div className="font-mono-num text-[11px] text-[#57534E] mt-0.5">
                  {formatMoneyRub(evaluation.netPurchaseCapacityEur * config.defaults.eurRate)}
                </div>
              </div>

              <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-3">
                <div className="text-xs text-[#57534E]">Доставка и документы</div>
                <div className="font-mono-num font-bold text-[#1C1917] mt-1">
                  {formatMoneyRub(evaluation.logisticsAndDocsRub)}
                </div>
                <div className="text-[11px] text-[#57534E] mt-0.5">
                  Логистика, таможня, ЧЗ
                </div>
              </div>

              <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-3">
                <div className="text-xs text-[#57534E]">
                  Резерв ({formatPercent(input.contingencyPct, 0)})
                </div>
                <div className="font-mono-num font-bold text-[#1C1917] mt-1">
                  {formatMoneyRub(evaluation.reserveRub)}
                </div>
                <div className="text-[11px] text-[#57534E] mt-0.5">
                  Курс и доп. расходы
                </div>
              </div>
            </div>
          </section>

          {/* Contour 2: Risks & Traffic Lights */}
          <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-3 print-card">
            <h3 className="text-sm font-semibold text-[#1C1917] pb-2.5 border-b border-[#E5E0D8]">
              Контур 2. Риски и ограничения (светофор)
            </h3>

            <div className="space-y-3">
              {[
                { title: 'Кассовый разрыв и порог входа', item: evaluation.cashGapRisk },
                { title: 'Срок годности и оборачиваемость', item: evaluation.shelfLifeRisk },
                { title: 'Оплата в евро и «Честный знак»', item: evaluation.complianceRisk },
              ].map((row) => (
                <div
                  key={row.title}
                  className="pb-3 border-b border-[#E5E0D8] last:border-b-0 last:pb-0 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[#1C1917]">
                      {row.title}
                    </span>
                    <StatusBadge level={row.item.level} label={row.item.label} />
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {row.item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Contour 3: Recommended Next Step */}
          <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-3 print-card">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5E0D8]">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                Контур 3. Рекомендуемый следующий шаг
              </h3>
              <StatusBadge
                level={evaluation.overallStatus}
                label={
                  evaluation.overallStatus === 'green'
                    ? 'Старт возможен'
                    : evaluation.overallStatus === 'amber'
                      ? 'Нужна подготовка'
                      : 'Высокий риск'
                }
              />
            </div>

            <div className="text-sm font-semibold text-[#284B55]">
              {evaluation.recommendationTitle}
            </div>

            <ul className="space-y-1.5">
              {evaluation.recommendationSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="text-[13px] text-[#1C1917] leading-relaxed flex items-start gap-2"
                >
                  <span className="font-mono-num text-xs font-semibold text-[#B85C38] mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="no-print pt-2">
              <button
                type="button"
                onClick={() =>
                  onGoToBrief(
                    `${formatMoneyEur(input.budgetEur)} (${formatMoneyRub(evaluation.budgetRub)})`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a14e2e] text-white text-[13px] font-medium transition-colors"
              >
                <ArrowRightCircle className="w-4 h-4" />
                <span>Заполнить бриф с этим бюджетом</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
