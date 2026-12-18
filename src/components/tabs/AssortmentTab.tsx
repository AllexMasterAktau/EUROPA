import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Upload,
  Trash2,
  Pencil,
  Check,
  X,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { SkuCalculated, SkuItem, SkuStatus, TerminalConfig } from '../../types/terminal';
import {
  calculateSkuRow,
  formatMoneyEur,
  formatMoneyRub,
  formatNumber,
  formatPercent,
} from '../../utils/calculations';
import { exportSkusToCsv, parseCsvToSkus } from '../../utils/storage';

interface AssortmentTabProps {
  config: TerminalConfig;
  skus: SkuItem[];
  onChangeSkus: (next: SkuItem[]) => void;
  onResetSkus: () => void;
}

type SortKey = 'name' | 'costRub' | 'retailRub' | 'netMarginPct' | 'stockQty';

const EMPTY_NEW_SKU: Omit<SkuItem, 'id'> = {
  name: '',
  category: 'Уход за лицом',
  purchaseEur: 2.8,
  retailRub: 1650,
  mpCommissionPct: 25,
  mpLogisticsRub: 110,
  returnsPct: 5,
  stockQty: 200,
};

export const AssortmentTab: React.FC<AssortmentTabProps> = ({
  config,
  skus,
  onChangeSkus,
  onResetSkus,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SkuStatus>('all');
  const [sortKey, setSortKey] = useState<SortKey>('netMarginPct');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SkuItem | null>(null);
  const [addingOpen, setAddingOpen] = useState(false);
  const [newSku, setNewSku] = useState<Omit<SkuItem, 'id'>>(EMPTY_NEW_SKU);
  const [csvNotice, setCsvNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const calculatedRows: SkuCalculated[] = useMemo(
    () => skus.map((item) => calculateSkuRow(item, config.defaults)),
    [skus, config.defaults]
  );

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = calculatedRows.filter((row) => {
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'name') {
        return a.name.localeCompare(b.name, 'ru') * dir;
      }
      return (a[sortKey] - b[sortKey]) * dir;
    });

    return list;
  }, [calculatedRows, search, statusFilter, sortKey, sortDir]);

  const totals = useMemo(() => {
    const totalStock = filteredAndSorted.reduce((s, r) => s + r.stockQty, 0);
    const totalCostRub = filteredAndSorted.reduce((s, r) => s + r.totalStockValueRub, 0);
    const totalProfitRub = filteredAndSorted.reduce(
      (s, r) => s + r.totalPotentialProfitRub,
      0
    );
    const avgMarginPct =
      filteredAndSorted.length > 0
        ? filteredAndSorted.reduce((s, r) => s + r.netMarginPct, 0) /
          filteredAndSorted.length
        : 0;
    return { totalStock, totalCostRub, totalProfitRub, avgMarginPct };
  }, [filteredAndSorted]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const handleStartEdit = (row: SkuItem) => {
    setEditingId(row.id);
    setEditDraft({ ...row });
  };

  const handleSaveEdit = () => {
    if (!editDraft || !editDraft.name.trim()) return;
    onChangeSkus(skus.map((s) => (s.id === editDraft.id ? editDraft : s)));
    setEditingId(null);
    setEditDraft(null);
  };

  const handleDelete = (id: string) => {
    onChangeSkus(skus.filter((s) => s.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditDraft(null);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSku.name.trim()) return;
    const item: SkuItem = {
      ...newSku,
      id: `sku-${Date.now()}`,
      name: newSku.name.trim(),
      category: newSku.category.trim() || 'Косметика',
    };
    onChangeSkus([item, ...skus]);
    setNewSku(EMPTY_NEW_SKU);
    setAddingOpen(false);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseCsvToSkus(text);
      if (parsed.length > 0) {
        onChangeSkus([...parsed, ...skus]);
        setCsvNotice(`Импортировано позиций: ${parsed.length}`);
      } else {
        setCsvNotice('Не удалось распознать строки CSV. Проверьте разделитель (; или ,).');
      }
      setTimeout(() => setCsvNotice(null), 4000);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const renderStatus = (status: SkuStatus) => {
    if (status === 'Лидер') {
      return (
        <span className="inline-block font-medium text-[#047857] whitespace-nowrap">
          Лидер
        </span>
      );
    }
    if (status === 'Норма') {
      return (
        <span className="inline-block font-medium text-[#B45309] whitespace-nowrap">
          Норма
        </span>
      );
    }
    return (
      <span className="inline-block font-medium text-[#BE123C] whitespace-nowrap">
        Неликвид / риск
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="no-print bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search & Status filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по названию или категории"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] focus:bg-white focus:border-[#284B55] focus:outline-none text-xs text-[#1C1917]"
              />
            </div>

            <div className="inline-flex flex-wrap bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg p-0.5">
              {(['all', 'Лидер', 'Норма', 'Неликвид / риск'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-[#1C1917] border border-[#E5E0D8]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {st === 'all' ? 'Все' : st}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAddingOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#284B55] hover:bg-[#1f3c44] text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Добавить SKU</span>
            </button>

            <button
              type="button"
              onClick={() => exportSkusToCsv(skus)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-xs font-medium text-[#1C1917] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#57534E]" />
              <span>Экспорт CSV</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E0D8] bg-white hover:bg-[#F7F5F2] text-xs font-medium text-[#1C1917] whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#57534E]" />
              <span>Импорт CSV</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={onResetSkus}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#E5E0D8] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F5F2] whitespace-nowrap"
              title="Вернуть 6 демо-позиций"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сброс</span>
            </button>
          </div>
        </div>

        {csvNotice && (
          <div className="text-xs font-medium text-[#284B55] bg-[#F7F5F2] border border-[#E5E0D8] rounded-lg px-3 py-2">
            {csvNotice}
          </div>
        )}

        {/* Add SKU form */}
        {addingOpen && (
          <form
            onSubmit={handleAddSubmit}
            className="pt-3 border-t border-[#E5E0D8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
          >
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                SKU / название
              </label>
              <input
                type="text"
                required
                value={newSku.name}
                onChange={(e) => setNewSku({ ...newSku, name: e.target.value })}
                placeholder="Например: Тоник с гиалуроновой кислотой"
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Категория
              </label>
              <input
                type="text"
                value={newSku.category}
                onChange={(e) => setNewSku({ ...newSku, category: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Закупка (€)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={newSku.purchaseEur}
                onChange={(e) =>
                  setNewSku({
                    ...newSku,
                    purchaseEur: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Розница (₽)
              </label>
              <input
                type="number"
                step="10"
                min={0}
                value={newSku.retailRub}
                onChange={(e) =>
                  setNewSku({
                    ...newSku,
                    retailRub: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Комиссия МП (%)
              </label>
              <input
                type="number"
                step="1"
                min={0}
                max={90}
                value={newSku.mpCommissionPct}
                onChange={(e) =>
                  setNewSku({
                    ...newSku,
                    mpCommissionPct: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Логистика МП (₽)
              </label>
              <input
                type="number"
                step="5"
                min={0}
                value={newSku.mpLogisticsRub}
                onChange={(e) =>
                  setNewSku({
                    ...newSku,
                    mpLogisticsRub: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Возвраты (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={80}
                value={newSku.returnsPct}
                onChange={(e) =>
                  setNewSku({
                    ...newSku,
                    returnsPct: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#1C1917] mb-1">
                Остаток (шт.)
              </label>
              <input
                type="number"
                step="10"
                min={0}
                value={newSku.stockQty}
                onChange={(e) =>
                  setNewSku({
                    ...newSku,
                    stockQty: Math.max(0, Math.round(parseFloat(e.target.value) || 0)),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] bg-[#F7F5F2] text-xs font-mono-num focus:bg-white focus:border-[#284B55] focus:outline-none"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#B85C38] text-white text-xs font-medium hover:bg-[#a14e2e]"
              >
                Сохранить
              </button>
              <button
                type="button"
                onClick={() => setAddingOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E5E0D8] text-xs text-[#57534E] hover:text-[#1C1917]"
              >
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E0D8] rounded-lg overflow-hidden print-card">
        <div className="px-4 py-2.5 border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>
            Расчёт себестоимости по курсу{' '}
            <span className="font-mono-num font-medium text-[#1C1917]">
              {formatNumber(config.defaults.eurRate, 2)} ₽
            </span>{' '}
            (+{formatMoneyRub(config.defaults.logisticsPerUnitRub + config.defaults.customsPerUnitRub)} логистика/ЧЗ) и налоге УСН{' '}
            <span className="font-mono-num font-medium text-[#1C1917]">
              {formatPercent(config.defaults.usnTaxPct, 0)}
            </span>
          </span>
          <span>
            Статус: Лидер &gt;30% · Норма 15–30% · Неликвид / риск &lt;15%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#F7F5F2] border-b border-[#E5E0D8] text-[#57534E]">
                <th className="py-2.5 px-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917] whitespace-nowrap"
                  >
                    <span>SKU / название</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Категория</th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  Закупка €
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('costRub')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    <span>Себест. РФ</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('retailRub')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    <span>Розница</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  Ком. МП
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  Лог. МП
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  Возвр.
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('netMarginPct')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    <span>Чистая маржа</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('stockQty')}
                    className="inline-flex items-center gap-1 hover:text-[#1C1917]"
                  >
                    <span>Остаток</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Статус</th>
                <th className="no-print py-2.5 px-3 font-medium text-right whitespace-nowrap">
                  Действия
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-8 px-4 text-center text-[#57534E]">
                    Позиции не найдены. Измените фильтр или добавьте новый SKU.
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((row) => {
                  const isEditing = editingId === row.id && editDraft !== null;
                  if (isEditing && editDraft) {
                    return (
                      <tr key={row.id} className="bg-[#F7F5F2]">
                        <td className="py-2 px-2">
                          <input
                            type="text"
                            value={editDraft.name}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, name: e.target.value })
                            }
                            className="w-44 px-2 py-1 rounded border border-[#284B55] bg-white text-xs"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <input
                            type="text"
                            value={editDraft.category}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, category: e.target.value })
                            }
                            className="w-28 px-2 py-1 rounded border border-[#E5E0D8] bg-white text-xs"
                          />
                        </td>
                        <td className="py-2 px-2 text-right">
                          <input
                            type="number"
                            step="0.1"
                            min={0}
                            value={editDraft.purchaseEur}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                purchaseEur: Math.max(0, parseFloat(e.target.value) || 0),
                              })
                            }
                            className="w-16 px-1.5 py-1 rounded border border-[#E5E0D8] bg-white text-xs font-mono-num text-right"
                          />
                        </td>
                        <td className="py-2 px-3 text-right font-mono-num text-[#57534E]">
                          —
                        </td>
                        <td className="py-2 px-2 text-right">
                          <input
                            type="number"
                            step="10"
                            min={0}
                            value={editDraft.retailRub}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                retailRub: Math.max(0, parseFloat(e.target.value) || 0),
                              })
                            }
                            className="w-20 px-1.5 py-1 rounded border border-[#E5E0D8] bg-white text-xs font-mono-num text-right"
                          />
                        </td>
                        <td className="py-2 px-2 text-right">
                          <input
                            type="number"
                            step="1"
                            min={0}
                            value={editDraft.mpCommissionPct}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                mpCommissionPct: Math.max(
                                  0,
                                  parseFloat(e.target.value) || 0
                                ),
                              })
                            }
                            className="w-14 px-1.5 py-1 rounded border border-[#E5E0D8] bg-white text-xs font-mono-num text-right"
                          />
                        </td>
                        <td className="py-2 px-2 text-right">
                          <input
                            type="number"
                            step="5"
                            min={0}
                            value={editDraft.mpLogisticsRub}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                mpLogisticsRub: Math.max(
                                  0,
                                  parseFloat(e.target.value) || 0
                                ),
                              })
                            }
                            className="w-16 px-1.5 py-1 rounded border border-[#E5E0D8] bg-white text-xs font-mono-num text-right"
                          />
                        </td>
                        <td className="py-2 px-2 text-right">
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            value={editDraft.returnsPct}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                returnsPct: Math.max(0, parseFloat(e.target.value) || 0),
                              })
                            }
                            className="w-14 px-1.5 py-1 rounded border border-[#E5E0D8] bg-white text-xs font-mono-num text-right"
                          />
                        </td>
                        <td className="py-2 px-3 text-right font-mono-num text-[#57534E]">
                          —
                        </td>
                        <td className="py-2 px-2 text-right">
                          <input
                            type="number"
                            step="10"
                            min={0}
                            value={editDraft.stockQty}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                stockQty: Math.max(
                                  0,
                                  Math.round(parseFloat(e.target.value) || 0)
                                ),
                              })
                            }
                            className="w-16 px-1.5 py-1 rounded border border-[#E5E0D8] bg-white text-xs font-mono-num text-right"
                          />
                        </td>
                        <td className="py-2 px-3 text-[#57534E]">Правка</td>
                        <td className="no-print py-2 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={handleSaveEdit}
                            className="p-1 text-[#047857] hover:bg-white rounded mr-1"
                            title="Сохранить"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditDraft(null);
                            }}
                            className="p-1 text-[#57534E] hover:bg-white rounded"
                            title="Отмена"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={row.id} className="hover:bg-[#F7F5F2]/60 transition-colors">
                      <td className="py-2.5 px-3 font-medium text-[#1C1917] min-w-[180px]">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-3 text-[#57534E] whitespace-nowrap">
                        {row.category}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatMoneyEur(row.purchaseEur, 2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatMoneyRub(row.costRub, 2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatMoneyRub(row.retailRub)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatPercent(row.mpCommissionPct, 0)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatMoneyRub(row.mpLogisticsRub)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatPercent(row.returnsPct, 1)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            row.netMarginPct > 30
                              ? 'text-[#047857]'
                              : row.netMarginPct >= 15
                                ? 'text-[#B45309]'
                                : 'text-[#BE123C]'
                          }`}
                        >
                          {formatMoneyRub(row.netMarginRub, 0)} ({formatPercent(row.netMarginPct)})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                        {formatNumber(row.stockQty)} шт.
                      </td>
                      <td className="py-2.5 px-3">{renderStatus(row.status)}</td>
                      <td className="no-print py-2.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(row)}
                          className="p-1 text-[#57534E] hover:text-[#1C1917] rounded mr-1"
                          title="Редактировать"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          className="p-1 text-[#57534E] hover:text-[#BE123C] rounded"
                          title="Удалить"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="bg-[#F7F5F2] border-t border-[#E5E0D8] font-semibold text-[#1C1917]">
                <td className="py-2.5 px-3" colSpan={3}>
                  Итого по выборке ({filteredAndSorted.length} SKU)
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                  Запас: {formatMoneyRub(totals.totalCostRub)}
                </td>
                <td className="py-2.5 px-3 text-right" colSpan={4}>
                  Потенциал чистой прибыли:
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num text-[#047857] whitespace-nowrap">
                  {formatMoneyRub(totals.totalProfitRub)} ({formatPercent(totals.avgMarginPct)} ср.)
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                  {formatNumber(totals.totalStock)} шт.
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
