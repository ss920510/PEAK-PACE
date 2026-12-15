import { getSportVisualMeta } from '../../lib/sportMeta';
import type { SportCategory } from '../../types/models';

interface EventCategoryLabelProps {
  category: SportCategory;
  customSportName?: string | null;
  title?: string;
  variant?: 'subtle' | 'solid' | 'dot' | 'dark';
  size?: 'sm' | 'md';
  className?: string;
}

export function EventCategoryLabel({
  category,
  customSportName,
  title,
  variant = 'subtle',
  size = 'sm',
  className = '',
}: EventCategoryLabelProps) {
  const meta = getSportVisualMeta(category, customSportName, title);
  const Icon = meta.icon;

  if (variant === 'dot') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-semibold ${
          size === 'sm' ? 'text-xs' : 'text-[13px]'
        } ${className}`}
        style={{ color: meta.textColor }}
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: meta.accentColor }}
        />
        <span className="truncate">{meta.label}</span>
      </span>
    );
  }

  if (variant === 'dark') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-[6px] bg-white/10 px-2.5 py-1 text-xs font-semibold text-white ${className}`}
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: meta.accentColor }}
        />
        <span>{meta.label}</span>
      </span>
    );
  }

  if (variant === 'solid') {
    return (
      <span
        style={{ backgroundColor: meta.accentColor }}
        className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 font-semibold text-white ${
          size === 'sm' ? 'text-[11px]' : 'text-xs'
        } ${className}`}
      >
        <Icon className="h-3 w-3 shrink-0" strokeWidth={2.2} />
        <span>{meta.label}</span>
      </span>
    );
  }

  return (
    <span
      style={{
        backgroundColor: meta.bgColor,
        color: meta.textColor,
      }}
      className={`inline-flex items-center gap-1 rounded-[6px] font-semibold ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2.1} />
      <span>{meta.label}</span>
    </span>
  );
}
