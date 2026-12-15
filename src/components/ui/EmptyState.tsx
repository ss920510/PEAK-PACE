import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[12px] bg-[var(--color-bg-card)] px-6 py-10 text-center ${className}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </div>
      <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
        {title}
      </p>
      {description && (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[var(--color-brand-accessible)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--color-brand-hover)]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
