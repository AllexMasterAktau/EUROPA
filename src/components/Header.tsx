import React from 'react';
import { Menu, Printer } from 'lucide-react';
import { FontScale, TabId } from '../types/terminal';
import { formatNumber } from '../utils/calculations';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  activeTab: TabId;
  eurRate: number;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  onPrint: () => void;
  onOpenMobileMenu: () => void;
  logoUrl: string;
  subtitle: string;
  onSecretTrigger: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  eurRate,
  fontScale,
  onChangeFontScale,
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

  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-[#E5E0D8] h-14 lg:h-16 px-4 lg:px-6 flex items-center justify-between gap-3">
      {/* Left zone: Mobile menu + Logo OR Desktop page title */}
      <div className="flex items-center gap-3 min-w-0">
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

        <h1 className="text-[15px] lg:text-[17px] font-semibold text-[#1C1917] truncate">
          {currentTitle}
        </h1>
      </div>

      {/* Right zone: EUR/RUB indicator + Font scale + PDF export */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className="hidden sm:flex items-center gap-1.5 text-[13px] text-[#57534E] whitespace-nowrap shrink-0 pr-1 border-r border-[#E5E0D8]"
          title="Рабочий курс расчёта"
        >
          <span>EUR/RUB</span>
          <span className="font-mono-num font-semibold text-[#1C1917] pr-2">
            {formatNumber(eurRate, 2)} ₽
          </span>
        </div>

        {/* Multi-step font scaling */}
        <div
          className="flex items-center bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-0.5 shrink-0"
          role="group"
          aria-label="Размер шрифта"
        >
          {(
            [
              { id: 'sm', label: 'A-', title: 'Мелкий шрифт (90%)' },
              { id: 'md', label: 'A', title: 'Стандартный шрифт (100%)' },
              { id: 'lg', label: 'A+', title: 'Крупный шрифт (115%)' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeFontScale(item.id)}
              title={item.title}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                fontScale === item.id
                  ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onPrint}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-[#1C1917] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Printer className="w-3.5 h-3.5 text-[#284B55]" />
          <span className="hidden sm:inline">Экспорт в PDF</span>
          <span className="sm:hidden">PDF</span>
        </button>
      </div>
    </header>
  );
};
