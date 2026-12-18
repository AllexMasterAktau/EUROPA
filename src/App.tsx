/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_BRIEF,
  DEFAULT_CONFIG,
  DEFAULT_QUICK_CALC,
  DEFAULT_READINESS,
  DEFAULT_SKUS,
  DEVELOPER_TG_URL,
  createEconomicsFromDefaults,
} from './data/defaults';
import {
  BriefInput,
  BusinessChannel,
  CurrencyState,
  EconomicsInput,
  FONT_STEP_PX,
  FontStep,
  QuickCalcState,
  ReadinessInput,
  SkuItem,
  TabId,
  TerminalConfig,
} from './types/terminal';
import { calculateEconomics } from './utils/calculations';
import { fetchCbrRates, getEffectiveEurRate } from './utils/currency';
import {
  createDefaultCurrencyState,
  loadBrief,
  loadConfig,
  loadCurrencyState,
  loadEconomics,
  loadFontStep,
  loadQuickCalc,
  loadReadiness,
  loadSkus,
  resetAllTerminalData,
  saveBrief,
  saveConfig,
  saveCurrencyState,
  saveEconomics,
  saveFontStep,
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
  const [fontStep, setFontStep] = useState<FontStep>(() => loadFontStep());
  const [currency, setCurrency] = useState<CurrencyState>(() =>
    loadCurrencyState(loadConfig().defaults)
  );
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [quickCalc, setQuickCalc] = useState<QuickCalcState>(() => loadQuickCalc());
  const [economicsInput, setEconomicsInput] = useState<EconomicsInput>(() =>
    loadEconomics(loadConfig().defaults)
  );
  const [readinessInput, setReadinessInput] = useState<ReadinessInput>(() =>
    loadReadiness()
  );
  const [skus, setSkus] = useState<SkuItem[]>(() => loadSkus());
  const [brief, setBrief] = useState<BriefInput>(() => loadBrief());

  const [pinModalOpen, setPinModalOpen] = useState(false);

  // Sync font step (13px..25px, default 19px at step 0) to root html element
  useEffect(() => {
    document.documentElement.style.fontSize = `${FONT_STEP_PX[fontStep]}px`;
    saveFontStep(fontStep);
  }, [fontStep]);

  const handleChangeCurrency = useCallback((next: CurrencyState) => {
    setCurrency(next);
    saveCurrencyState(next);
  }, []);

  const syncWithCbr = useCallback(async (isInitialAuto = false) => {
    setSyncLoading(true);
    try {
      const result = await fetchCbrRates();
      setCurrency((prev) => {
        const updated: CurrencyState = {
          ...prev,
          cbrEurRate: result.eurRate,
          cbrUsdRate: result.usdRate,
          cbrDate: result.cbrDate,
          lastSyncedAt: result.syncedAt,
        };
        saveCurrencyState(updated);
        return updated;
      });
      setSyncError(null);
    } catch {
      if (!isInitialAuto || currency.mode === 'auto') {
        setSyncError('Не удалось обновить курс ЦБ, используется сохранённое значение');
      }
    } finally {
      setSyncLoading(false);
    }
  }, [currency.mode]);

  useEffect(() => {
    syncWithCbr(true);
    // Run initial CBR rate sync once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const effectiveEurRate = getEffectiveEurRate(currency, config.defaults.eurRate);

  const effectiveConfig = useMemo<TerminalConfig>(
    () => ({
      ...config,
      defaults: {
        ...config.defaults,
        eurRate: effectiveEurRate,
      },
    }),
    [config, effectiveEurRate]
  );

  const effectiveEconomicsInput = useMemo<EconomicsInput>(
    () => ({
      ...economicsInput,
      eurRate: effectiveEurRate,
    }),
    [economicsInput, effectiveEurRate]
  );

  const liveBriefEconomics = useMemo(() => {
    const res = calculateEconomics(effectiveEconomicsInput);
    return {
      unitCostRub: res.landedUnitRub,
      savingsRub: res.savingsVsWholesaleRub,
      netMarginPct: res.netMarginPct,
    };
  }, [effectiveEconomicsInput]);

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
      eurRate: effectiveEurRate,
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
    setActiveTab('brief');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToBriefFromReadiness = (budgetText: string) => {
    handleChangeBrief({ ...brief, budgetText });
    setActiveTab('brief');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetAll = () => {
    resetAllTerminalData();
    setConfig(DEFAULT_CONFIG);
    setCurrency(createDefaultCurrencyState(DEFAULT_CONFIG.defaults));
    setSyncError(null);
    setQuickCalc(DEFAULT_QUICK_CALC);
    setEconomicsInput(createEconomicsFromDefaults(DEFAULT_CONFIG.defaults));
    setReadinessInput(DEFAULT_READINESS);
    setSkus(DEFAULT_SKUS);
    setBrief(DEFAULT_BRIEF);
    setFontStep(0);
    syncWithCbr(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSelectTab = (tab: TabId) => {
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
          eurRate={effectiveEurRate}
          currency={currency}
          fallbackEurRate={config.defaults.eurRate}
          syncLoading={syncLoading}
          syncError={syncError}
          onSyncCbr={() => syncWithCbr(false)}
          onChangeCurrency={handleChangeCurrency}
          fontStep={fontStep}
          onChangeFontStep={setFontStep}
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
            {effectiveEurRate.toFixed(2).replace('.', ',')} ₽
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 max-w-[82rem] w-full mx-auto print-full-width">
          {activeTab === 'home' && (
            <HomeTab
              config={effectiveConfig}
              quickCalc={quickCalc}
              onChangeQuickCalc={handleChangeQuickCalc}
              onGoToFullCalculator={handleGoToFullCalculator}
            />
          )}

          {activeTab === 'economics' && (
            <EconomicsTab
              config={effectiveConfig}
              input={effectiveEconomicsInput}
              currency={currency}
              syncLoading={syncLoading}
              onSyncCbr={() => syncWithCbr(false)}
              onChangeCurrency={handleChangeCurrency}
              onChange={handleChangeEconomics}
              onReset={() =>
                handleChangeEconomics(createEconomicsFromDefaults(effectiveConfig.defaults))
              }
              onTransferToBrief={handleTransferToBrief}
              onPrint={handlePrint}
            />
          )}

          {activeTab === 'readiness' && (
            <ReadinessTab
              config={effectiveConfig}
              input={readinessInput}
              onChange={handleChangeReadiness}
              onReset={() => handleChangeReadiness(DEFAULT_READINESS)}
              onGoToBrief={handleGoToBriefFromReadiness}
            />
          )}

          {activeTab === 'assortment' && (
            <AssortmentTab
              config={effectiveConfig}
              skus={skus}
              onChangeSkus={handleChangeSkus}
              onResetSkus={() => handleChangeSkus(DEFAULT_SKUS)}
            />
          )}

          {activeTab === 'brief' && (
            <BriefTab
              config={effectiveConfig}
              brief={brief}
              linkedEconomics={liveBriefEconomics}
              onChange={handleChangeBrief}
              onReset={() => handleChangeBrief(DEFAULT_BRIEF)}
            />
          )}

          {activeTab === 'faq' && <FaqTab faq={config.faq} />}

          {activeTab === 'admin' && (
            <AdminPanel
              config={config}
              currency={currency}
              syncLoading={syncLoading}
              syncError={syncError}
              onSyncCbr={() => syncWithCbr(false)}
              onChangeCurrency={handleChangeCurrency}
              onUpdateConfig={handleUpdateConfig}
              onResetAll={handleResetAll}
              onExit={() => setActiveTab('home')}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-[#E5E0D8] bg-white px-4 sm:px-6 py-4 text-xs text-[#57534E]">
          <div className="max-w-[82rem] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-medium text-[#1C1917]">
                Расчётная модель подготовлена в{' '}
                <a
                  href={DEVELOPER_TG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#284B55] underline decoration-[#284B55]/40 underline-offset-2 hover:text-[#B85C38] hover:decoration-[#B85C38] transition-colors"
                >
                  Intelligent Business Systems®
                </a>
              </div>
              <div>
                Все расчёты носят справочный характер и уточняются по актуальным прайсам фабрик и курсу валют на день оплаты.
              </div>
            </div>

            <a
              href={DEVELOPER_TG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="no-print self-start lg:self-center inline-flex items-center justify-center px-3 py-1.5 rounded-lg border border-[#E5E0D8] hover:border-[#284B55] bg-white text-xs font-medium text-[#284B55] hover:text-[#B85C38] transition-colors whitespace-nowrap shrink-0"
            >
              Связь с разработчиком
            </a>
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
