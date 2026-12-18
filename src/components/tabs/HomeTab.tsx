import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  CHANNEL_OPTIONS,
  CLIENT_CASES,
  EXPERT_CREDENTIALS,
  PAIN_POINTS,
  THREE_STEPS,
} from '../../data/defaults';
import { BusinessChannel, QuickCalcState, TerminalConfig } from '../../types/terminal';
import {
  buildQuickMessengerMessage,
  calculateQuickEstimate,
  formatMoneyEur,
  formatMoneyRub,
  formatNumber,
} from '../../utils/calculations';
import { MessengerActions } from '../MessengerActions';

interface HomeTabProps {
  config: TerminalConfig;
  quickCalc: QuickCalcState;
  onChangeQuickCalc: (next: QuickCalcState) => void;
  onGoToFullCalculator: (channel: BusinessChannel, budgetEur: number) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  config,
  quickCalc,
  onChangeQuickCalc,
  onGoToFullCalculator,
}) => {
  const [photoError, setPhotoError] = useState(false);
  const estimate = calculateQuickEstimate(quickCalc, config.defaults);
  const messengerMessage = buildQuickMessengerMessage(quickCalc, config.defaults);

  const showExpertPhoto = Boolean(
    config.profile.photoUrl &&
      config.profile.photoUrl.trim().length > 0 &&
      config.profile.photoUrl !== 'placeholder' &&
      !photoError
  );

  return (
    <div className="space-y-6">
      {/* First Screen: 2-column balanced split on desktop */}
      <section className="grid grid-cols-1 lg:grid-cols-[58fr_42fr] gap-5 items-stretch">
        {/* Left column (~58%): Expert card & credentials */}
        <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-5 print-card">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {/* 4:5 portrait container */}
            <div className="w-36 sm:w-44 shrink-0">
              <div className="aspect-[4/5] w-full rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] overflow-hidden flex flex-col items-center justify-center text-center">
                {showExpertPhoto ? (
                  <img
                    src={config.profile.photoUrl}
                    alt={config.profile.name}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2.5 h-full p-3">
                    <div className="w-14 h-14 rounded-lg bg-[#284B55] text-white flex items-center justify-center text-xl font-semibold tracking-tight">
                      АП
                    </div>
                    <span className="text-xs leading-snug text-[#57534E]">
                      Фото эксперта — загрузите в настройках
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Name, headline, bio */}
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                <span className="font-medium text-[#284B55]">{config.profile.name}</span>
                <span aria-hidden="true">·</span>
                <span>Италия, Польша, Венгрия</span>
                <span aria-hidden="true">·</span>
                <span>B2B-импорт косметики</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-[#1C1917] leading-snug [text-wrap:balance]">
                {config.profile.headline}
              </h2>

              <p className="text-sm text-[#57534E] leading-relaxed">
                {config.profile.bio}
              </p>
            </div>
          </div>

          {/* Credentials list */}
          <div className="pt-4 border-t border-[#E5E0D8]">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {EXPERT_CREDENTIALS.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm text-[#1C1917] leading-relaxed flex items-start gap-2"
                >
                  <span className="font-mono-num text-xs font-semibold text-[#284B55] mt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column (~42%): Quick Participation Calculator */}
        <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-5 print-card">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#1C1917]">
                Рассчитать возможность участия
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                Оцените объём первой партии и экономию против российского опта
              </p>
            </div>

            {/* Channel selection */}
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                Ваш канал продаж
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {CHANNEL_OPTIONS.map((ch) => {
                  const active = quickCalc.channel === ch;
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => onChangeQuickCalc({ ...quickCalc, channel: ch })}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-left transition-colors truncate ${
                        active
                          ? 'bg-[#284B55] text-white border-[#284B55]'
                          : 'bg-[#F7F5F2] text-[#1C1917] border-[#E5E0D8] hover:bg-white'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget slider */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="quick-budget-range"
                  className="text-xs font-medium text-[#1C1917]"
                >
                  Закупочный бюджет
                </label>
                <div className="text-right">
                  <span className="font-mono-num text-base font-semibold text-[#1C1917]">
                    {formatMoneyEur(estimate.budgetEur)}
                  </span>
                  <span className="font-mono-num text-xs text-[#57534E] ml-1.5">
                    ({formatMoneyRub(estimate.budgetRub)})
                  </span>
                </div>
              </div>

              <input
                id="quick-budget-range"
                type="range"
                min={700}
                max={15000}
                step={100}
                value={quickCalc.budgetEur}
                onChange={(e) =>
                  onChangeQuickCalc({
                    ...quickCalc,
                    budgetEur: Number(e.target.value),
                  })
                }
                className="europa-range w-full"
              />
              <div className="flex justify-between text-xs font-mono-num text-[#57534E] mt-1">
                <span>700 €</span>
                <span>5 000 €</span>
                <span>10 000 €</span>
                <span>15 000 €</span>
              </div>
            </div>

            {/* Instant Output */}
            <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-3.5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-[#57534E]">Ориентировочная экономия против опта РФ</span>
                <span className="font-mono-num text-lg font-bold text-[#047857]">
                  {formatMoneyRub(estimate.savingsRub)}
                </span>
              </div>

              <div className="pt-2 border-t border-[#E5E0D8] grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[#57534E]">Кратность выгоды</div>
                  <div className="font-mono-num font-semibold text-[#B85C38] mt-0.5">
                    в {estimate.multiplier.toFixed(2).replace('.', ',')} раза дешевле
                  </div>
                </div>
                <div>
                  <div className="text-[#57534E]">Объём при ср. цене {formatNumber(config.defaults.factoryPriceEur, 2)} €</div>
                  <div className="font-mono-num font-semibold text-[#1C1917] mt-0.5">
                    ~{formatNumber(estimate.estimatedUnits)} шт.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onGoToFullCalculator(quickCalc.channel, estimate.budgetEur)}
            className="no-print w-full py-2.5 px-4 rounded-lg bg-[#B85C38] hover:bg-[#a14e2e] text-white text-sm font-medium transition-colors"
          >
            Перейти к полному расчёту
          </button>
        </div>
      </section>

      {/* Pain Points (5 concise cards) */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#1C1917]">
          Какую проблему решает система
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {PAIN_POINTS.map((pain, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E5E0D8] rounded-lg p-4 flex flex-col gap-1.5 print-card"
            >
              <div className="font-mono-num text-xs font-semibold text-[#B85C38]">
                0{idx + 1}
              </div>
              <h3 className="text-sm font-semibold text-[#1C1917] leading-snug">
                {pain.title}
              </h3>
              <p className="text-xs text-[#57534E] leading-relaxed">{pain.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Offer Essence: 3 Steps */}
      <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 sm:p-6 space-y-4 print-card">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#E5E0D8]">
          <h2 className="text-base font-semibold text-[#1C1917]">
            Суть предложения — 3 шага под ключ
          </h2>
          <div className="text-xs text-[#57534E]">
            Первая поставка за 1–2 недели · Мин. заказ от 700–1 000 € · Скидки 50–70% и бесплатные тестеры
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {THREE_STEPS.map((item) => (
            <div key={item.step} className="space-y-1.5">
              <div className="text-xs font-semibold text-[#284B55]">{item.step}</div>
              <h3 className="text-sm font-semibold text-[#1C1917] leading-snug">
                {item.title}
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Client Cases (2 compact cards) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1C1917]">Кейсы клиентов</h2>
          <a
            href="https://t.me/pryakhina_otzyvy"
            target="_blank"
            rel="noopener noreferrer"
            className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-sm font-medium text-[#284B55] transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Все кейсы</span>
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CLIENT_CASES.map((c) => (
            <div
              key={c.name}
              className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-2 print-card"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-sm font-semibold text-[#1C1917]">
                  {c.name} <span className="font-normal text-[#57534E]">· {c.role}</span>
                </div>
                <span className="text-xs font-semibold text-[#047857]">{c.metric}</span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed">{c.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Messenger Contacts */}
      <section className="no-print bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="text-base font-semibold text-[#1C1917]">
            Связаться с Алиной Пряхиной по кодовому слову «ЕВРОПА»
          </h2>
          <span className="text-xs text-[#57534E]">
            В сообщение автоматически подставится ваш выбранный канал и бюджет
          </span>
        </div>

        <MessengerActions
          messengers={config.messengers}
          messageText={messengerMessage}
          secondaryCopyLabel="Скопировать текст для Авито"
        />
      </section>
    </div>
  );
};
