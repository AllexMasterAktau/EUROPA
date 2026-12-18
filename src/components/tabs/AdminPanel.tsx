import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  LogOut,
  Check,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { DEFAULT_CONFIG } from '../../data/defaults';
import {
  CurrencyMode,
  CurrencyState,
  FaqItem,
  TerminalConfig,
} from '../../types/terminal';
import { formatNumber } from '../../utils/calculations';
import {
  EUR_RATE_MAX,
  EUR_RATE_MIN,
  formatCbrDate,
  formatSyncDateTime,
} from '../../utils/currency';
import { exportConfigJson } from '../../utils/storage';
import { DefaultLogoSvg } from '../BrandLogo';

interface AdminPanelProps {
  config: TerminalConfig;
  currency: CurrencyState;
  syncLoading: boolean;
  syncError: string | null;
  onSyncCbr: () => void;
  onChangeCurrency: (next: CurrencyState) => void;
  onUpdateConfig: (next: TerminalConfig) => void;
  onResetAll: () => void;
  onExit: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  currency,
  syncLoading,
  syncError,
  onSyncCbr,
  onChangeCurrency,
  onUpdateConfig,
  onResetAll,
  onExit,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');

  const photoFileRef = useRef<HTMLInputElement>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);
  const jsonImportRef = useRef<HTMLInputElement>(null);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleImageUpload = (
    file: File | undefined,
    target: 'photoUrl' | 'logoUrl'
  ) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      flashNotice('Файл слишком большой (макс. 2 МБ для localStorage).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      onUpdateConfig({
        ...config,
        profile: { ...config.profile, [target]: dataUrl },
      });
      flashNotice(
        target === 'photoUrl' ? 'Фото эксперта обновлено' : 'Логотип обновлён'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      question: newFaqQuestion.trim(),
      answer: newFaqAnswer.trim(),
    };
    onUpdateConfig({ ...config, faq: [...config.faq, item] });
    setNewFaqQuestion('');
    setNewFaqAnswer('');
    flashNotice('Вопрос добавлен в FAQ');
  };

  const handleUpdateFaq = (id: string, field: 'question' | 'answer', val: string) => {
    onUpdateConfig({
      ...config,
      faq: config.faq.map((f) => (f.id === id ? { ...f, [field]: val } : f)),
    });
  };

  const handleDeleteFaq = (id: string) => {
    onUpdateConfig({
      ...config,
      faq: config.faq.filter((f) => f.id !== id),
    });
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPin.trim();
    if (trimmed.length < 4) {
      flashNotice('PIN-код должен содержать минимум 4 символа');
      return;
    }
    onUpdateConfig({ ...config, adminPin: trimmed });
    setNewPin('');
    flashNotice('Локальный PIN-код обновлён');
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Partial<TerminalConfig>;
        onUpdateConfig({
          profile: { ...DEFAULT_CONFIG.profile, ...(parsed.profile || {}) },
          messengers: { ...DEFAULT_CONFIG.messengers, ...(parsed.messengers || {}) },
          defaults: { ...DEFAULT_CONFIG.defaults, ...(parsed.defaults || {}) },
          faq:
            Array.isArray(parsed.faq) && parsed.faq.length > 0
              ? parsed.faq
              : config.faq,
          adminPin:
            typeof parsed.adminPin === 'string' && parsed.adminPin.trim().length >= 4
              ? parsed.adminPin.trim()
              : config.adminPin,
        });
        flashNotice('Конфигурация импортирована');
      } catch {
        flashNotice('Ошибка чтения JSON-файла');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Top Admin Bar */}
      <div className="bg-white border border-[#E5E0D8] rounded-lg p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#1C1917]">
            Локальный режим редактирования (браузер)
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Все изменения сохраняются исключительно в localStorage вашего браузера
          </p>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#284B55] hover:bg-[#1f3c44] text-white text-xs font-medium transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Выйти из админ-панели</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#047857]/10 border border-[#047857]/30 text-[#047857] text-xs font-medium"
        >
          <Check className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}

      {/* 1. Profile & Media */}
      <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1C1917] pb-2.5 border-b border-[#E5E0D8]">
          1. Профиль и медиа
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Имя эксперта
            </label>
            <input
              type="text"
              value={config.profile.name}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  profile: { ...config.profile, name: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Подзаголовок под логотипом
            </label>
            <input
              type="text"
              value={config.profile.subtitle}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  profile: { ...config.profile, subtitle: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Главный заголовок
            </label>
            <input
              type="text"
              value={config.profile.headline}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  profile: { ...config.profile, headline: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Краткое описание деятельности
            </label>
            <textarea
              rows={2}
              value={config.profile.bio}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  profile: { ...config.profile, bio: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>
        </div>

        {/* Photo & Logo Upload/URL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-3.5 rounded-lg bg-[#F7F5F2] border border-[#E5E0D8] space-y-2.5">
            <div className="text-xs font-medium text-[#1C1917]">Фото эксперта (URL или файл)</div>
            <input
              type="text"
              value={config.profile.photoUrl === 'placeholder' ? '' : config.profile.photoUrl}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  profile: { ...config.profile, photoUrl: e.target.value },
                })
              }
              placeholder="Вставьте URL или загрузите файл"
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => photoFileRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#E5E0D8] text-xs font-medium text-[#1C1917] hover:bg-[#F7F5F2]"
              >
                Загрузить фото
              </button>
              {config.profile.photoUrl !== DEFAULT_CONFIG.profile.photoUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConfig({
                      ...config,
                      profile: {
                        ...config.profile,
                        photoUrl: DEFAULT_CONFIG.profile.photoUrl,
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs text-[#57534E] hover:text-[#1C1917]"
                >
                  Вернуть фото Алины
                </button>
              )}
              {config.profile.photoUrl !== 'placeholder' && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConfig({
                      ...config,
                      profile: { ...config.profile, photoUrl: 'placeholder' },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-[#E5E0D8] text-xs text-[#57534E] hover:text-[#1C1917]"
                >
                  Вернуть плейсхолдер «АП»
                </button>
              )}
            </div>
            <input
              ref={photoFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e.target.files?.[0], 'photoUrl')}
              className="hidden"
            />
          </div>

          <div className="p-3.5 rounded-lg bg-[#F7F5F2] border border-[#E5E0D8] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#1C1917]">Логотип (PNG/SVG/URL)</span>
              <DefaultLogoSvg size={24} />
            </div>
            <input
              type="text"
              value={config.profile.logoUrl}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  profile: { ...config.profile, logoUrl: e.target.value },
                })
              }
              placeholder="Вставьте URL или загрузите файл"
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => logoFileRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#E5E0D8] text-xs font-medium text-[#1C1917] hover:bg-[#F7F5F2]"
              >
                Загрузить логотип
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateConfig({
                    ...config,
                    profile: { ...config.profile, logoUrl: '' },
                  });
                  flashNotice('Восстановлен встроенный SVG-логотип');
                }}
                className="px-3 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs text-[#57534E] hover:text-[#1C1917]"
              >
                Вернуть пример SVG-логотипа
              </button>
            </div>
            <input
              ref={logoFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e.target.files?.[0], 'logoUrl')}
              className="hidden"
            />
          </div>
        </div>
      </section>

      {/* 2. Messenger Contacts */}
      <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1C1917] pb-2.5 border-b border-[#E5E0D8]">
          2. Контакты мессенджеров и Авито
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Номер WhatsApp (цифры, напр. 79991234567)
            </label>
            <input
              type="text"
              value={config.messengers.whatsappPhone}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  messengers: { ...config.messengers, whatsappPhone: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Username или ссылка Telegram (напр. Alina_Pryakhina)
            </label>
            <input
              type="text"
              value={config.messengers.telegramUsername}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  messengers: { ...config.messengers, telegramUsername: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Ссылка на профиль / чат MAX
            </label>
            <input
              type="url"
              value={config.messengers.maxProfileUrl}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  messengers: { ...config.messengers, maxProfileUrl: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Ссылка на объявление Авито
            </label>
            <input
              type="url"
              value={config.messengers.avitoListingUrl}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  messengers: { ...config.messengers, avitoListingUrl: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-sm focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 3. Default Calc Parameters */}
      <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-5">
        <h3 className="text-sm font-semibold text-[#1C1917] pb-2.5 border-b border-[#E5E0D8]">
          3. Параметры расчётов по умолчанию
        </h3>

        {/* Currency management sub-block */}
        <div className="p-4 rounded-lg bg-[#F7F5F2] border border-[#E5E0D8] space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#1C1917]">
                Управление курсом EUR/RUB (ЦБ РФ и наценка)
              </div>
              <div className="text-xs text-[#57534E] mt-0.5">
                Курс ЦБ:{' '}
                <span className="font-mono-num font-semibold text-[#1C1917]">
                  {currency.cbrEurRate !== null
                    ? `${formatNumber(currency.cbrEurRate, 2)} ₽`
                    : 'не загружен'}
                </span>{' '}
                · Дата ЦБ: {formatCbrDate(currency.cbrDate)} · Обновлено:{' '}
                {formatSyncDateTime(currency.lastSyncedAt)}
              </div>
            </div>

            <button
              type="button"
              onClick={onSyncCbr}
              disabled={syncLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#284B55] hover:bg-[#1f3c44] text-white text-xs font-medium transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`}
              />
              <span>
                {syncLoading
                  ? 'Синхронизация...'
                  : 'Синхронизировать с ЦБ РФ сейчас'}
              </span>
            </button>
          </div>

          {syncError && (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#B45309]/10 border border-[#B45309]/25 text-xs text-[#B45309]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{syncError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                Режим по умолчанию для новых посетителей
              </label>
              <select
                value={config.defaults.defaultCurrencyMode}
                onChange={(e) => {
                  const mode = e.target.value as CurrencyMode;
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, defaultCurrencyMode: mode },
                  });
                  onChangeCurrency({ ...currency, mode });
                }}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs focus:border-[#284B55] focus:outline-none"
              >
                <option value="auto">Авто (ЦБ РФ)</option>
                <option value="manual">Вручную (резервный курс)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                Резервный курс оффлайн ({EUR_RATE_MIN}–{EUR_RATE_MAX} ₽)
              </label>
              <input
                type="number"
                step="0.1"
                min={EUR_RATE_MIN}
                max={EUR_RATE_MAX}
                value={config.defaults.eurRate}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isFinite(val)) return;
                  const clamped = Math.min(
                    EUR_RATE_MAX,
                    Math.max(EUR_RATE_MIN, val)
                  );
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, eurRate: clamped },
                  });
                }}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs font-mono-num focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                Наценка на оплату в евро (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={50}
                value={config.defaults.defaultConversionMarkupPct}
                onChange={(e) => {
                  const val = Math.min(
                    50,
                    Math.max(0, parseFloat(e.target.value) || 0)
                  );
                  onUpdateConfig({
                    ...config,
                    defaults: {
                      ...config.defaults,
                      defaultConversionMarkupPct: val,
                    },
                  });
                  onChangeCurrency({ ...currency, conversionMarkupPct: val });
                }}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs font-mono-num focus:border-[#284B55] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(
            [
              { key: 'factoryPriceEur', label: 'Цена фабрики (€)', step: '0.1' },
              { key: 'logisticsPerUnitRub', label: 'Логистика (₽/шт)', step: '1' },
              { key: 'customsPerUnitRub', label: 'Таможня/ЧЗ (₽/шт)', step: '1' },
              { key: 'wholesalePriceRub', label: 'Опт РФ (₽/шт)', step: '10' },
              { key: 'retailPriceRub', label: 'Розница (₽/шт)', step: '50' },
              { key: 'mpCommissionPct', label: 'Комиссия МП (%)', step: '1' },
              { key: 'mpLogisticsRub', label: 'Логистика МП (₽)', step: '5' },
              { key: 'returnsReservePct', label: 'Возвраты (%)', step: '0.5' },
              { key: 'usnTaxPct', label: 'Налог УСН (%)', step: '1' },
            ] as const
          ).map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                {field.label}
              </label>
              <input
                type="number"
                step={field.step}
                min={0}
                value={config.defaults[field.key]}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: {
                      ...config.defaults,
                      [field.key]: Math.max(0, parseFloat(e.target.value) || 0),
                    },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. FAQ Editor */}
      <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1C1917] pb-2.5 border-b border-[#E5E0D8]">
          4. Редактор FAQ
        </h3>

        <div className="space-y-3">
          {config.faq.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] space-y-2"
            >
              <div className="flex items-start gap-2">
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) =>
                    handleUpdateFaq(item.id, 'question', e.target.value)
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => handleDeleteFaq(item.id)}
                  className="p-1.5 rounded-lg border border-[#E5E0D8] bg-white text-[#57534E] hover:text-[#BE123C]"
                  title="Удалить вопрос"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={item.answer}
                onChange={(e) => handleUpdateFaq(item.id, 'answer', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-white text-xs"
              />
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddFaq}
          className="pt-3 border-t border-[#E5E0D8] space-y-2.5"
        >
          <div className="text-xs font-medium text-[#1C1917]">Добавить новый вопрос</div>
          <input
            type="text"
            value={newFaqQuestion}
            onChange={(e) => setNewFaqQuestion(e.target.value)}
            placeholder="Текст вопроса"
            className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs focus:bg-white focus:border-[#284B55] focus:outline-none"
          />
          <textarea
            rows={2}
            value={newFaqAnswer}
            onChange={(e) => setNewFaqAnswer(e.target.value)}
            placeholder="Развёрнутый ответ"
            className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs focus:bg-white focus:border-[#284B55] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#284B55] text-white text-xs font-medium hover:bg-[#1f3c44]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Добавить в FAQ</span>
          </button>
        </form>
      </section>

      {/* 5. Security & Backup */}
      <section className="bg-white border border-[#E5E0D8] rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#1C1917] pb-2.5 border-b border-[#E5E0D8]">
          5. Безопасность и резервное копирование
        </h3>

        <form
          onSubmit={handleChangePin}
          className="flex flex-col sm:flex-row sm:items-end gap-3 pb-4 border-b border-[#E5E0D8]"
        >
          <div className="flex-1 max-w-xs">
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              Сменить локальный PIN-код (хранится в браузере)
            </label>
            <input
              type="password"
              inputMode="numeric"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="Новый PIN (от 4 символов)"
              className="w-full px-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-xs font-medium text-[#1C1917]"
          >
            Сохранить PIN
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportConfigJson(config)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-xs font-medium text-[#1C1917]"
          >
            <Download className="w-3.5 h-3.5 text-[#284B55]" />
            <span>Экспорт конфига JSON</span>
          </button>

          <button
            type="button"
            onClick={() => jsonImportRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-xs font-medium text-[#1C1917]"
          >
            <Upload className="w-3.5 h-3.5 text-[#284B55]" />
            <span>Импорт конфига JSON</span>
          </button>
          <input
            ref={jsonImportRef}
            type="file"
            accept=".json,application/json"
            onChange={handleJsonImport}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#BE123C]/30 text-[#BE123C] hover:bg-[#BE123C]/5 text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить все настройки</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-[#BE123C]/5 border border-[#BE123C]/30 rounded-lg px-3 py-1.5">
              <span className="text-xs text-[#BE123C] font-medium">
                Подтвердить сброс?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  flashNotice('Все настройки возвращены к заводским значениям');
                }}
                className="px-2.5 py-1 rounded bg-[#BE123C] text-white text-xs font-medium"
              >
                Да, сбросить
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded border border-[#E5E0D8] bg-white text-xs text-[#57534E]"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
