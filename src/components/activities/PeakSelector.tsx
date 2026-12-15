import { useMemo, useState } from 'react';
import { Check, Mountain, Search, X } from 'lucide-react';
import {
  TAIWAN_BAIYUE,
  TAIWAN_XIAOBAIYUE,
  peakEntryToInfo,
  type TaiwanPeakEntry,
} from '../../data/taiwanPeaks';
import type { PeakGroup, PeakInfo } from '../../types/models';

interface PeakSelectorProps {
  value: PeakInfo | null;
  onChange: (peak: PeakInfo | null) => void;
  onSelectAutoFill?: (peak: PeakInfo) => void;
}

export function PeakSelector({
  value,
  onChange,
  onSelectAutoFill,
}: PeakSelectorProps) {
  const [activeTab, setActiveTab] = useState<PeakGroup>(
    value?.group ?? 'baiyue'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [customPeakName, setCustomPeakName] = useState(
    value?.group === 'custom' ? value.name : ''
  );

  const list = activeTab === 'baiyue' ? TAIWAN_BAIYUE : TAIWAN_XIAOBAIYUE;

  const filteredPeaks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.county.toLowerCase().includes(q) ||
        String(p.number).padStart(3, '0').includes(q) ||
        String(p.elevation).includes(q)
    );
  }, [list, searchQuery]);

  const handleSelectEntry = (entry: TaiwanPeakEntry) => {
    const info = peakEntryToInfo(entry);
    onChange(info);
    onSelectAutoFill?.(info);
  };

  const handleCustomChange = (name: string) => {
    setCustomPeakName(name);
    const trimmed = name.trim();
    if (trimmed) {
      onChange({ group: 'custom', name: trimmed });
    } else {
      onChange(null);
    }
  };

  return (
    <div className="space-y-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <Mountain className="h-4 w-4 text-[var(--cat-hiking-text)]" />
          山岳清單（台灣百岳 / 小百岳 / 自訂）
        </div>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setCustomPeakName('');
            }}
            className="inline-flex min-h-[28px] items-center gap-1 rounded-[6px] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
            清除
          </button>
        )}
      </div>

      {value && (
        <div
          style={{
            backgroundColor: 'var(--cat-hiking-bg)',
            color: 'var(--cat-hiking-text)',
          }}
          className="tabular-nums flex items-center justify-between rounded-[6px] px-3 py-1.5 text-xs font-semibold"
        >
          <span>
            已選取：
            {value.group === 'baiyue'
              ? '台灣百岳'
              : value.group === 'xiaobaiyue'
                ? '台灣小百岳'
                : '自訂步道'}{' '}
            · {value.name}
            {value.elevation
              ? `（${value.elevation.toLocaleString('zh-TW')}m）`
              : ''}
          </span>
          <Check className="h-4 w-4 shrink-0" />
        </div>
      )}

      <div className="grid grid-cols-3 gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-white p-1">
        {(
          [
            { key: 'baiyue', label: '台灣百岳 100' },
            { key: 'xiaobaiyue', label: '小百岳 100' },
            { key: 'custom', label: '自訂步道' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setSearchQuery('');
            }}
            className={`tabular-nums min-h-[38px] whitespace-nowrap rounded-[6px] px-2 text-xs font-semibold transition ${
              activeTab === tab.key
                ? 'bg-[var(--text-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'custom' ? (
        <input
          type="text"
          value={customPeakName}
          onChange={(e) => handleCustomChange(e.target.value)}
          maxLength={30}
          placeholder="例如：陽明山東西大縱走、鳶嘴稍來"
          className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
        />
      ) : (
        <div className="space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`搜尋${activeTab === 'baiyue' ? '百岳' : '小百岳'}山名、縣市或編號`}
              className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-white pl-9 pr-8 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="清除搜尋"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="thin-scrollbar max-h-44 overflow-y-auto divide-y divide-[var(--border-subtle)] rounded-[8px] border border-[var(--border-subtle)] bg-white">
            {filteredPeaks.length === 0 ? (
              <div className="px-3 py-5 text-center text-xs text-[var(--text-secondary)]">
                找不到符合「{searchQuery}」的山岳，可切換至「自訂步道」。
              </div>
            ) : (
              filteredPeaks.map((entry) => {
                const isSelected =
                  value?.group === entry.group && value?.name === entry.name;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleSelectEntry(entry)}
                    className={`flex min-h-[42px] w-full items-center justify-between gap-2 px-3 py-1.5 text-left transition ${
                      isSelected
                        ? 'bg-[var(--cat-hiking-bg)] text-[var(--cat-hiking-text)]'
                        : 'hover:bg-[var(--bg-page)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="tabular-nums font-mono text-[11px] text-[var(--text-secondary)]">
                          #{String(entry.number).padStart(3, '0')}
                        </span>
                        <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {entry.name}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-secondary)]">
                        {entry.county}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="tabular-nums text-xs font-medium text-[var(--cat-hiking-text)]">
                        {entry.elevation.toLocaleString('zh-TW')}m
                      </span>
                      {isSelected && <Check className="h-4 w-4" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
