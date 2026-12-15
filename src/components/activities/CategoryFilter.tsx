import {
  Dumbbell,
  Flag,
  Flame,
  Footprints,
  LayoutGrid,
  Mountain,
  type LucideIcon,
} from 'lucide-react';
import { SPORT_CATEGORIES, type SportCategory } from '../../types/models';

export type CategoryFilterValue = 'all' | SportCategory;

export const CATEGORY_ICON_MAP: Record<CategoryFilterValue, LucideIcon> = {
  all: LayoutGrid,
  marathon: Footprints,
  hiking: Mountain,
  harco: Flame,
  weight: Dumbbell,
  other: Flag,
};

interface CategoryFilterProps {
  selected: CategoryFilterValue;
  onChange: (value: CategoryFilterValue) => void;
  counts: Record<CategoryFilterValue, number>;
}

const ORDERED_KEYS: CategoryFilterValue[] = [
  'all',
  'marathon',
  'hiking',
  'harco',
  'weight',
  'other',
];

export function CategoryFilter({
  selected,
  onChange,
  counts,
}: CategoryFilterProps) {
  return (
    <div
      className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
      role="tablist"
      aria-label="挑戰分類篩選"
    >
      {ORDERED_KEYS.map((key) => {
        const isActive = selected === key;
        const label = key === 'all' ? '全部' : SPORT_CATEGORIES[key].label;
        const Icon = CATEGORY_ICON_MAP[key];
        const count = counts[key] ?? 0;

        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(key)}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border px-3 py-1.5 text-xs font-semibold transition ${
              isActive
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[#D4D4D8]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>{label}</span>
            <span
              className={`tabular-nums text-[11px] ${
                isActive ? 'text-zinc-300' : 'text-[var(--text-secondary)]'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
