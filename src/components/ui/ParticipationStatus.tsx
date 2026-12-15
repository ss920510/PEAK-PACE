import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, HelpCircle, X } from 'lucide-react';
import { RSVP_META, type RsvpStatus } from '../../types/models';

interface ParticipationStatusProps {
  currentStatus?: RsvpStatus;
  disabled?: boolean;
  counts?: Record<RsvpStatus, number>;
  /** compact: 已表態時收合為精簡按鈕，點開變更；expanded: 直接展開三格 */
  mode?: 'compact' | 'expanded';
  /** dark: 用於深色 Hero 卡片底部 */
  surface?: 'light' | 'dark';
  onSelect: (status: RsvpStatus) => void;
}

const ORDER: RsvpStatus[] = ['going', 'maybe', 'not_going'];

export function ParticipationStatus({
  currentStatus,
  disabled = false,
  counts,
  mode = 'compact',
  surface = 'light',
  onSelect,
}: ParticipationStatusProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleChoose = (status: RsvpStatus) => {
    onSelect(status);
    setMenuOpen(false);
  };

  const renderIcon = (status: RsvpStatus) => {
    if (status === 'going') return Check;
    if (status === 'maybe') return HelpCircle;
    return X;
  };

  // Compact 模式：未表態或已表態皆收合為單一可變更按鈕，減少重複按鈕佔位
  if (mode === 'compact') {
    const activeMeta = currentStatus ? RSVP_META[currentStatus] : null;
    const ActiveIcon = currentStatus ? renderIcon(currentStatus) : null;

    const triggerClasses = (() => {
      if (surface === 'dark') {
        if (currentStatus === 'going') {
          return 'bg-[var(--color-brand-accessible)] text-white border-transparent hover:bg-[var(--color-brand-hover)]';
        }
        if (currentStatus === 'maybe') {
          return 'bg-white/15 text-white border-white/20 hover:bg-white/20';
        }
        if (currentStatus === 'not_going') {
          return 'bg-white/10 text-neutral-300 border-white/15 hover:bg-white/15';
        }
        return 'bg-white text-[var(--color-text-primary)] border-transparent hover:bg-neutral-100';
      }

      if (currentStatus === 'going') {
        return 'bg-[var(--color-brand-accessible)] text-white border-transparent hover:bg-[var(--color-brand-hover)]';
      }
      if (currentStatus === 'maybe') {
        return 'bg-[var(--color-text-primary)] text-white border-transparent hover:bg-neutral-800';
      }
      if (currentStatus === 'not_going') {
        return 'bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-neutral-200';
      }
      return 'bg-white text-[var(--color-text-primary)] border-[var(--color-border-strong)] hover:bg-[var(--color-bg-page)]';
    })();

    return (
      <div
        ref={containerRef}
        className="relative inline-block"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          disabled={disabled}
          aria-expanded={menuOpen}
          aria-haspopup="listbox"
          aria-label={
            activeMeta
              ? `目前參與意願：${activeMeta.label}，點擊變更`
              : '選擇參與意願'
          }
          onClick={() => setMenuOpen((prev) => !prev)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 text-sm font-semibold transition disabled:opacity-60 ${triggerClasses}`}
        >
          {ActiveIcon && <ActiveIcon className="h-4 w-4 shrink-0" strokeWidth={2.2} />}
          <span>{activeMeta ? activeMeta.label : '表態參與'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 opacity-80 transition-transform ${
              menuOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={2.2}
          />
        </button>

        {menuOpen && (
          <div
            role="listbox"
            aria-label="變更群組參與意願"
            className="absolute bottom-full right-0 z-40 mb-1.5 w-44 overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white p-1 shadow-lg"
          >
            <p className="px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-text-secondary)]">
              群組參與意願
            </p>
            {ORDER.map((status) => {
              const meta = RSVP_META[status];
              const Icon = renderIcon(status);
              const isSelected = currentStatus === status;
              const count = counts?.[status];

              return (
                <button
                  key={status}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleChoose(status)}
                  className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[8px] px-2.5 text-left text-sm font-semibold transition ${
                    isSelected
                      ? status === 'going'
                        ? 'bg-[var(--color-brand-soft)] text-[var(--color-brand-accessible)]'
                        : 'bg-[var(--color-bg-page)] text-[var(--color-text-primary)]'
                      : 'text-[var(--color-text-primary)] hover:bg-[var(--color-bg-page)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={2.1} />
                    <span>{meta.label}</span>
                  </span>
                  {typeof count === 'number' && count > 0 && (
                    <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Expanded 模式：供活動詳情頁或尚未表態的明確選擇使用
  return (
    <div
      className="grid grid-cols-3 gap-2"
      role="group"
      aria-label="選擇群組參與意願"
    >
      {ORDER.map((status) => {
        const meta = RSVP_META[status];
        const isActive = currentStatus === status;
        const count = counts?.[status];
        const Icon = renderIcon(status);

        const activeStyle =
          status === 'going'
            ? 'bg-[var(--color-brand-accessible)] text-white border-transparent'
            : status === 'maybe'
              ? 'bg-[var(--color-text-primary)] text-white border-transparent'
              : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border-[var(--color-border-strong)]';

        const idleStyle =
          surface === 'dark'
            ? 'bg-white/10 text-white border-white/15 hover:bg-white/15'
            : 'bg-white text-[var(--color-text-primary)] border-[var(--color-border)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-page)]';

        return (
          <button
            key={status}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={(e) => {
              e.stopPropagation();
              handleChoose(status);
            }}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border px-2.5 text-sm font-semibold transition disabled:opacity-60 ${
              isActive ? activeStyle : idleStyle
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={2.1} />
            <span>{meta.label}</span>
            {typeof count === 'number' && count > 0 && (
              <span
                className={`tabular-nums text-xs ${
                  isActive
                    ? status === 'not_going'
                      ? 'text-[var(--color-text-secondary)]'
                      : 'text-white/85'
                    : surface === 'dark'
                      ? 'text-white/70'
                      : 'text-[var(--color-text-secondary)]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
