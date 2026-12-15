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
      className="group flex w-full flex-col rounded-[16px] bg-[var(--color-bg-card)] p-4 text-left transition hover:bg-neutral-50/80"
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
            style={{
              backgroundColor: `${accentColor}14`,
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

        <div className="flex shrink-0 items-center gap-1">
          <span className="font-display text-2xl font-bold leading-none text-[var(--color-text-primary)]">
            {count}
          </span>
          <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
            / {total} {unit}
          </span>
          <ChevronRight
            className="ml-0.5 h-4 w-4 text-[var(--color-text-secondary)] transition group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </div>
      </div>

      {children && <div className="mt-3.5 w-full">{children}</div>}
    </button>
  );
}
