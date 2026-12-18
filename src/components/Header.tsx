import React from 'react';
import { Menu, Printer } from 'lucide-react';
import {
  FONT_STEP_MAX,
  FONT_STEP_MIN,
  FONT_STEP_PX,
  FontStep,
  TabId,
} from '../types/terminal';
import { formatNumber } from '../utils/calculations';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  activeTab: TabId;
  eurRate: number;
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
  fontStep,
  onChangeFontStep,
  onPrint,
  onOpenMobileMenu,
  logoUrl,
  subtitle,
  onSecretTrigger,
}) => {
  const currentTitle =
    activeTab === 'admin'
      ? 'Настройки терминала'
      : NAV_ITEMS.find((t) => t.id === activeTab)?.label || 'Главная';

  const currentPx = FONT_STEP_PX[fontStep];
  const currentPct = Math.round((currentPx / 16) * 100);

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

      {/* Right zone: EUR/RUB indicator + 7-step Font scale + PDF export */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className="hidden md:flex items-center gap-1.5 text-sm text-[#57534E] whitespace-nowrap shrink-0 pr-2 border-r border-[#E5E0D8]"
          title="Рабочий курс расчёта"
        >
          <span>EUR/RUB</span>
          <span className="font-mono-num font-semibold text-[#1C1917]">
            {formatNumber(eurRate, 2)} ₽
          </span>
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
