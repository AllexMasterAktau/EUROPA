import React from 'react';
import {
  LayoutDashboard,
  Calculator,
  ShieldCheck,
  TableProperties,
  FileText,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { TabId } from '../types/terminal';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  logoUrl: string;
  subtitle: string;
  onSecretTrigger: () => void;
}

export const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Главная', shortLabel: 'Главная', icon: LayoutDashboard },
  { id: 'economics', label: 'Экономика: Фабрика vs Опт', shortLabel: 'Экономика', icon: Calculator },
  { id: 'readiness', label: 'Готовность к импорту', shortLabel: 'Готовность', icon: ShieldCheck },
  { id: 'assortment', label: 'Ассортимент WB / Ozon', shortLabel: 'SKU WB/Ozon', icon: TableProperties },
  { id: 'brief', label: 'Бриф «ЕВРОПА»', shortLabel: 'Бриф', icon: FileText },
  { id: 'faq', label: 'FAQ', shortLabel: 'FAQ', icon: HelpCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  logoUrl,
  subtitle,
  onSecretTrigger,
}) => {
  const handlePick = (id: TabId) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E5E0D8] transition-[width] duration-200 ${
          collapsed ? 'w-[4.25rem]' : 'w-[14.75rem]'
        }`}
      >
        <div className="min-h-[4rem] h-auto py-3 px-3.5 border-b border-[#E5E0D8] flex items-center justify-between gap-2">
          <BrandLogo
            logoUrl={logoUrl}
            subtitle={subtitle}
            collapsed={collapsed}
            onSecretTrigger={onSecretTrigger}
          />
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2] transition-colors shrink-0"
              title="Свернуть меню"
              aria-label="Свернуть меню"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-2 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2] transition-colors"
              title="Развернуть меню"
              aria-label="Развернуть меню"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePick(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#284B55] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2]'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-3.5 border-t border-[#E5E0D8] text-xs text-[#57534E] leading-relaxed">
            Прямые контракты с фабриками Италии, Польши и Венгрии
          </div>
        )}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1C1917]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[16.5rem] max-w-[85vw] bg-white h-full border-r border-[#E5E0D8] flex flex-col">
            <div className="min-h-[3.5rem] h-auto py-2.5 px-4 border-b border-[#E5E0D8] flex items-center justify-between">
              <BrandLogo
                logoUrl={logoUrl}
                subtitle={subtitle}
                onSecretTrigger={onSecretTrigger}
              />
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-2 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2]"
                aria-label="Закрыть меню"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#284B55] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
};
