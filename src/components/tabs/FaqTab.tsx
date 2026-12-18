import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItem } from '../../types/terminal';

interface FaqTabProps {
  faq: FaqItem[];
}

export const FaqTab: React.FC<FaqTabProps> = ({ faq }) => {
  const [openId, setOpenId] = useState<string | null>(faq[0]?.id || null);

  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 sm:p-6 space-y-2 print-card">
        <h2 className="text-base font-semibold text-[#1C1917]">
          Частые вопросы по прямым закупкам из Европы
        </h2>
        <p className="text-xs text-[#57534E] leading-relaxed">
          Условия работы с фабриками Италии, Польши и Венгрии, оплата в евро, сроки запуска и оформление документов.
        </p>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-lg divide-y divide-[#E5E0D8] print-card">
        {faq.length === 0 ? (
          <div className="p-6 text-sm text-[#57534E] text-center">
            Список вопросов пуст. Добавьте вопросы в настройках терминала.
          </div>
        ) : (
          faq.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F7F5F2]/60 transition-colors"
                >
                  <span className="text-sm font-medium text-[#1C1917] leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-[13px] text-[#57534E] leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-4 text-xs text-[#57534E] leading-relaxed">
        Все расчёты себестоимости, маржинальности и сроков поставки в терминале носят справочный характер и уточняются под конкретные фабрики, ассортимент и актуальный курс валют на дату выставления инвойса.
      </div>
    </div>
  );
};
