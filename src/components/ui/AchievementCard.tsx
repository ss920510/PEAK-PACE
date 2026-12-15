import { ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface AchievementCardProps {
  title: string;
  subtitle?: string;
  count: number;
  total: number;
  unit: string;
  accentColor: string;
  icon: LucideIcon;
  onClick: () => void;
  children?: ReactNode;
}

export function AchievementCard({
  title,
  subtitle,
  count,
  total,
  unit,
  accentColor,
  icon: Icon,
  onClick,
  children,
}: AchievementCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col rounded-[12px] bg-[var(--color-bg-card)] p-4 text-left transition hover:bg-neutral-50/80"
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
            style={{
              backgroundColor: `${accentColor}16`,
              color: accentColor,
            }}
          >
            <Icon className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-[var(--color-text-primary)]">
              {title}
            </h3>
            {subtitle && (
              <p className="truncate text-[11px] text-[var(--color-text-secondary)]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <ChevronRight
          className="mt-1 h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition group-hover:translate-x-0.5 group-hover:text-[var(--color-text-primary)]"
          strokeWidth={2}
        />
      </div>

      {/* 單一大型完成數據主視覺（不重複百分比與剩餘數） */}
      <div className="mt-3 flex items-baseline gap-1.5">
        <span
          className="font-display text-3xl font-bold leading-none"
          style={{ color: count > 0 ? accentColor : 'var(--color-brand-accessible)' }}
        >
          {count}
        </span>
        <span className="tabular-nums text-xs font-semibold text-[var(--color-text-secondary)]">
          / {total} {unit}
        </span>
      </div>

      {children && <div className="mt-3 w-full">{children}</div>}
    </button>
  );
}
