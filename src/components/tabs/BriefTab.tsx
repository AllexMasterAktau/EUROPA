import React from 'react';
import { RotateCcw } from 'lucide-react';
import { CHANNEL_OPTIONS, COUNTRY_OPTIONS } from '../../data/defaults';
import { BriefInput, BusinessChannel, TerminalConfig } from '../../types/terminal';
import { buildBriefMessage } from '../../utils/calculations';
import { MessengerActions } from '../MessengerActions';

interface BriefTabProps {
  config: TerminalConfig;
  brief: BriefInput;
  linkedEconomics?: {
    unitCostRub: number;
    savingsRub: number;
    netMarginPct: number;
  };
  onChange: (next: BriefInput) => void;
  onReset: () => void;
}

export const BriefTab: React.FC<BriefTabProps> = ({
  config,
  brief,
  linkedEconomics,
  onChange,
  onReset,
}) => {
  const toggleCountry = (country: string) => {
    const exists = brief.countries.includes(country);
    const next = exists
      ? brief.countries.filter((c) => c !== country)
      : [...brief.countries, country];
    onChange({ ...brief, countries: next });
  };

  const previewText = buildBriefMessage(brief, linkedEconomics);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-5 items-start">
      {/* Left: Brief Questionnaire */}
      <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4 print-card">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5E0D8]">
          <div>
            <h2 className="text-base font-semibold text-[#1C1917]">
              Анкета перед обращением — бриф «ЕВРОПА»
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              Заполните параметры запроса — расчёт из вкладки «Экономика» подтягивается автоматически
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="no-print inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2] shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Очистить</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="brief-name"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Ваше имя
            </label>
            <input
              id="brief-name"
              type="text"
              value={brief.clientName}
              onChange={(e) => onChange({ ...brief, clientName: e.target.value })}
              placeholder="Например: Елена"
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="brief-city"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Город
            </label>
            <input
              id="brief-city"
              type="text"
              value={brief.city}
              onChange={(e) => onChange({ ...brief, city: e.target.value })}
              placeholder="Например: Москва / Екатеринбург"
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="brief-channel"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Канал сбыта
            </label>
            <select
              id="brief-channel"
              value={brief.channel}
              onChange={(e) =>
                onChange({ ...brief, channel: e.target.value as BusinessChannel })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm"
            >
              {CHANNEL_OPTIONS.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="brief-budget"
              className="block text-xs font-medium text-[#1C1917] mb-1"
            >
              Бюджет на первую партию
            </label>
            <input
              id="brief-budget"
              type="text"
              value={brief.budgetText}
              onChange={(e) => onChange({ ...brief, budgetText: e.target.value })}
              placeholder="Например: 2 800 €"
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm font-mono-num"
            />
          </div>
        </div>

        {/* Countries */}
        <div>
          <span className="block text-xs font-medium text-[#1C1917] mb-1.5">
            Интересующие страны производства
          </span>
          <div className="flex flex-wrap gap-2">
            {COUNTRY_OPTIONS.map((country) => {
              const selected = brief.countries.includes(country);
              return (
                <button
                  key={country}
                  type="button"
                  onClick={() => toggleCountry(country)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[#284B55] text-white border-[#284B55]'
                      : 'bg-[#F7F5F2] text-[#1C1917] border-[#E5E0D8] hover:bg-white'
                  }`}
                >
                  {country}
                </button>
              );
            })}
          </div>
        </div>

        {/* Checkboxes */}
        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.needsFreeTesters}
              onChange={(e) =>
                onChange({ ...brief, needsFreeTesters: e.target.checked })
              }
              className="w-4 h-4 rounded accent-[#284B55]"
            />
            <span>Нужны бесплатные тестеры от фабрик</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.needsDeclarationsAndCz}
              onChange={(e) =>
                onChange({ ...brief, needsDeclarationsAndCz: e.target.checked })
              }
              className="w-4 h-4 rounded accent-[#284B55]"
            />
            <span>Нужна помощь с декларациями и маркировкой «Честный знак»</span>
          </label>
        </div>

        {/* Comment */}
        <div>
          <label
            htmlFor="brief-comment"
            className="block text-xs font-medium text-[#1C1917] mb-1"
          >
            Комментарий или интересующие категории
          </label>
          <textarea
            id="brief-comment"
            rows={3}
            value={brief.comment}
            onChange={(e) => onChange({ ...brief, comment: e.target.value })}
            placeholder="Например: интересует уходовая косметика для лица и декоративная линейка для маркетплейсов"
            className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-sm"
          />
        </div>
      </div>

      {/* Right: Message Preview & Messenger Actions */}
      <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4 lg:sticky lg:top-20 print-card">
        <div className="pb-3 border-b border-[#E5E0D8]">
          <h2 className="text-base font-semibold text-[#1C1917]">
            Готовое сообщение с кодовым словом «ЕВРОПА»
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Проверьте текст перед отправкой в удобный мессенджер
          </p>
        </div>

        <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-[#1C1917] bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-4">
          {previewText}
        </pre>

        <div className="no-print">
          <MessengerActions
            messengers={config.messengers}
            messageText={previewText}
            secondaryCopyLabel="Скопировать текст"
            compact
          />
        </div>
      </div>
    </div>
  );
};
