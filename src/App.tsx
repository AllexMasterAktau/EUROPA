/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  DEFAULT_BRIEF,
  DEFAULT_CONFIG,
  DEFAULT_QUICK_CALC,
  DEFAULT_READINESS,
  DEFAULT_SKUS,
  createEconomicsFromDefaults,
} from './data/defaults';
import {
  BriefInput,
  BusinessChannel,
  EconomicsInput,
  FontScale,
  QuickCalcState,
  ReadinessInput,
  SkuItem,
  TabId,
  TerminalConfig,
} from './types/terminal';
import { calculateEconomics } from './utils/calculations';
import {
  loadBrief,
  loadConfig,
  loadEconomics,
  loadFontScale,
  loadQuickCalc,
  loadReadiness,
  loadSkus,
  resetAllTerminalData,
  saveBrief,
  saveConfig,
  saveEconomics,
  saveFontScale,
  saveQuickCalc,
  saveReadiness,
  saveSkus,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { PinModal } from './components/PinModal';
import { HomeTab } from './components/tabs/HomeTab';
import { EconomicsTab } from './components/tabs/EconomicsTab';
import { ReadinessTab } from './components/tabs/ReadinessTab';
import { AssortmentTab } from './components/tabs/AssortmentTab';
import { BriefTab } from './components/tabs/BriefTab';
import { FaqTab } from './components/tabs/FaqTab';
import { AdminPanel } from './components/tabs/AdminPanel';

export default function App() {
  const [config, setConfig] = useState<TerminalConfig>(() => loadConfig());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>(() => loadFontScale());

  const [quickCalc, setQuickCalc] = useState<QuickCalcState>(() => loadQuickCalc());
  const [economicsInput, setEconomicsInput] = useState<EconomicsInput>(() =>
    loadEconomics(loadConfig().defaults)
  );
  const [readinessInput, setReadinessInput] = useState<ReadinessInput>(() =>
    loadReadiness()
  );
  const [skus, setSkus] = useState<SkuItem[]>(() => loadSkus());
  const [brief, setBrief] = useState<BriefInput>(() => loadBrief());
  const [linkedBriefEcon, setLinkedBriefEcon] = useState<
    { unitCostRub: number; savingsRub: number; netMarginPct: number } | undefined
  >(undefined);

  const [pinModalOpen, setPinModalOpen] = useState(false);

  // Sync font scale to root element so all rem sizes scale proportionally
  useEffect(() => {
    const pct = fontScale === 'sm' ? '90%' : fontScale === 'lg' ? '115%' : '100%';
    document.documentElement.style.fontSize = pct;
    saveFontScale(fontScale);
  }, [fontScale]);

  const handleUpdateConfig = (next: TerminalConfig) => {
    setConfig(next);
    saveConfig(next);
  };

  const handleChangeQuickCalc = (next: QuickCalcState) => {
    setQuickCalc(next);
    saveQuickCalc(next);
  };

  const handleChangeEconomics = (next: EconomicsInput) => {
    setEconomicsInput(next);
    saveEconomics(next);
  };

  const handleChangeReadiness = (next: ReadinessInput) => {
    setReadinessInput(next);
    saveReadiness(next);
  };

  const handleChangeSkus = (next: SkuItem[]) => {
    setSkus(next);
    saveSkus(next);
  };

  const handleChangeBrief = (next: BriefInput) => {
    setBrief(next);
    saveBrief(next);
  };

  const handleGoToFullCalculator = (
    channel: BusinessChannel,
    budgetEur: number
  ) => {
    const unitEur =
      economicsInput.factoryPriceMode === 'discounted'
        ? economicsInput.factoryPriceEur
        : economicsInput.baseFactoryPriceEur *
          (1 - economicsInput.factoryDiscountPct / 100);
    const safeUnitEur = unitEur > 0 ? unitEur : config.defaults.factoryPriceEur;
    const qty = Math.max(1, Math.round(budgetEur / safeUnitEur));

    const nextEcon: EconomicsInput = {
      ...economicsInput,
      eurRate: config.defaults.eurRate,
      quantity: qty,
      salesMode: channel === 'Селлер WB и Ozon' ? 'marketplace' : 'wholesale',
    };
    handleChangeEconomics(nextEcon);
    setActiveTab('economics');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTransferToBrief = (summary: {
    budgetText: string;
    channelIsMp: boolean;
    unitCostRub: number;
    savingsRub: number;
    netMarginPct: number;
  }) => {
    const nextBrief: BriefInput = {
      ...brief,
      budgetText: summary.budgetText,
      channel: summary.channelIsMp ? 'Селлер WB и Ozon' : quickCalc.channel,
    };
    handleChangeBrief(nextBrief);
    setLinkedBriefEcon({
      unitCostRub: summary.unitCostRub,
      savingsRub: summary.savingsRub,
      netMarginPct: summary.netMarginPct,
    });
    setActiveTab('brief');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToBriefFromReadiness = (budgetText: string) => {
    handleChangeBrief({ ...brief, budgetText });
    const res = calculateEconomics(economicsInput);
    setLinkedBriefEcon({
      unitCostRub: res.landedUnitRub,
      savingsRub: res.savingsVsWholesaleRub,
      netMarginPct: res.netMarginPct,
    });
    setActiveTab('brief');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetAll = () => {
    resetAllTerminalData();
    setConfig(DEFAULT_CONFIG);
    setQuickCalc(DEFAULT_QUICK_CALC);
    setEconomicsInput(createEconomicsFromDefaults(DEFAULT_CONFIG.defaults));
    setReadinessInput(DEFAULT_READINESS);
    setSkus(DEFAULT_SKUS);
    setBrief(DEFAULT_BRIEF);
    setLinkedBriefEcon(undefined);
    setFontScale('md');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSelectTab = (tab: TabId) => {
    if (tab === 'brief' && !linkedBriefEcon) {
      const res = calculateEconomics(economicsInput);
      setLinkedBriefEcon({
        unitCostRub: res.landedUnitRub,
        savingsRub: res.savingsVsWholesaleRub,
        netMarginPct: res.netMarginPct,
      });
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#F7F5F2] text-[#1C1917]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        logoUrl={config.profile.logoUrl}
        subtitle={config.profile.subtitle}
        onSecretTrigger={() => setPinModalOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeTab={activeTab}
          eurRate={
            activeTab === 'economics' ? economicsInput.eurRate : config.defaults.eurRate
          }
          fontScale={fontScale}
          onChangeFontScale={setFontScale}
          onPrint={handlePrint}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          logoUrl={config.profile.logoUrl}
          subtitle={config.profile.subtitle}
          onSecretTrigger={() => setPinModalOpen(true)}
        />

        {/* Print-only header */}
        <div className="hidden print-only mb-4 pb-3 border-b border-[#D6D1C7]">
          <div className="text-lg font-bold">
            ЕВРОПА — Расчётно-аналитический терминал ({config.profile.name})
          </div>
          <div className="text-xs text-[#57534E]">
            Дата формирования: {new Date().toLocaleDateString('ru-RU')} · Курс EUR/RUB:{' '}
            {economicsInput.eurRate.toFixed(2).replace('.', ',')} ₽
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 max-w-[1260px] w-full mx-auto print-full-width">
          {activeTab === 'home' && (
            <HomeTab
              config={config}
              quickCalc={quickCalc}
              onChangeQuickCalc={handleChangeQuickCalc}
              onGoToFullCalculator={handleGoToFullCalculator}
            />
          )}

          {activeTab === 'economics' && (
            <EconomicsTab
              config={config}
              input={economicsInput}
              onChange={handleChangeEconomics}
              onReset={() =>
                handleChangeEconomics(createEconomicsFromDefaults(config.defaults))
              }
              onTransferToBrief={handleTransferToBrief}
              onPrint={handlePrint}
            />
          )}

          {activeTab === 'readiness' && (
            <ReadinessTab
              config={config}
              input={readinessInput}
              onChange={handleChangeReadiness}
              onReset={() => handleChangeReadiness(DEFAULT_READINESS)}
              onGoToBrief={handleGoToBriefFromReadiness}
            />
          )}

          {activeTab === 'assortment' && (
            <AssortmentTab
              config={config}
              skus={skus}
              onChangeSkus={handleChangeSkus}
              onResetSkus={() => handleChangeSkus(DEFAULT_SKUS)}
            />
          )}

          {activeTab === 'brief' && (
            <BriefTab
              config={config}
              brief={brief}
              linkedEconomics={linkedBriefEcon}
              onChange={handleChangeBrief}
              onReset={() => handleChangeBrief(DEFAULT_BRIEF)}
            />
          )}

          {activeTab === 'faq' && <FaqTab faq={config.faq} />}

          {activeTab === 'admin' && (
            <AdminPanel
              config={config}
              onUpdateConfig={handleUpdateConfig}
              onResetAll={handleResetAll}
              onExit={() => setActiveTab('home')}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-[#E5E0D8] bg-white px-4 sm:px-6 py-4 text-xs text-[#57534E]">
          <div className="max-w-[1260px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="font-medium text-[#1C1917]">
              Расчётная модель подготовлена в Intelligent Business Systems®
            </div>
            <div>
              Все расчёты носят справочный характер и уточняются по актуальным прайсам фабрик и курсу валют на день оплаты.
            </div>
          </div>
        </footer>
      </div>

      <PinModal
        open={pinModalOpen}
        expectedPin={config.adminPin}
        onSuccess={() => {
          setPinModalOpen(false);
          setActiveTab('admin');
        }}
        onClose={() => setPinModalOpen(false)}
      />
    </div>
  );
}
