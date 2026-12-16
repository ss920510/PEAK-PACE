import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, HelpCircle, X } from 'lucide-react';
import { RSVP_META, type RsvpStatus } from '../../types/models';

interface ParticipationStatusProps {
  currentStatus?: RsvpStatus;
  disabled?: boolean;
  counts?: Record<RsvpStatus, number>;
  /** compact: 單一精簡可展開狀態按鈕；expanded: 直接展開三格 */
  mode?: 'compact' | 'expanded';
  /** dark: 用於深色 Hero 卡片 */
  surface?: 'light' | 'dark';
  fullWidth?: boolean;
  onSelect: (status: RsvpStatus) => void;
}

const ORDER: RsvpStatus[] = ['going', 'maybe', 'not_going'];

export function ParticipationStatus({
  currentStatus,
  disabled = false,
  counts,
  mode = 'compact',
  surface = 'light',
  fullWidth = false,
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

  if (mode === 'compact') {
    const activeMeta = currentStatus ? RSVP_META[currentStatus] : null;
    const ActiveIcon = currentStatus ? renderIcon(currentStatus) : null;

    // 已完成表態採較低視覺權重（淺橘底深橘字或描邊）；未表態才呈現明確主要行動感
    const triggerClasses = (() => {
      if (surface === 'dark') {
        if (currentStatus === 'going') {
          return 'bg-[#3D2419] text-[#FF9A66] border-[#FF500055] hover:bg-[#4A2C1E]';
        }
        if (currentStatus === 'maybe') {
          return 'bg-white/10 text-neutral-200 border-white/15 hover:bg-white/15';
        }
        if (currentStatus === 'not_going') {
          return 'bg-white/[0.06] text-neutral-400 border-white/10 hover:bg-white/12';
        }
        return 'bg-[var(--color-brand-accessible)] text-white border-transparent hover:bg-[var(--color-brand-hover)]';
      }

      if (currentStatus === 'going') {
        return 'bg-[#FFF3EB] text-[#B83800] border-[#F5C5AA] hover:bg-[#FFE8DB]';
      }
      if (currentStatus === 'maybe') {
        return 'bg-[#F2F2EE] text-[var(--color-text-primary)] border-[#D6D6D0] hover:bg-[#E8E8E2]';
      }
      if (currentStatus === 'not_going') {
        return 'bg-[#F5F5F3] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[#EAEAE6]';
      }
      return 'bg-white text-[var(--color-brand-accessible)] border-[#F2BFA2] hover:bg-[#FFF3EB]';
    })();

    return (
      <div
        ref={containerRef}
        className={`relative ${fullWidth ? 'block w-full' : 'inline-block'}`}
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
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 text-sm font-semibold transition disabled:opacity-60 ${
            fullWidth ? 'w-full' : ''
          } ${triggerClasses}`}
        >
          {ActiveIcon && (
            <ActiveIcon className="h-4 w-4 shrink-0" strokeWidth={2.2} />
          )}
          <span>{activeMeta ? activeMeta.label : '表態參與'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform ${
              menuOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={2.2}
          />
        </button>

        {menuOpen && (
          <div
            role="listbox"
            aria-label="變更群組參與意願"
            className={`absolute bottom-full z-40 mb-1.5 overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white p-1 shadow-lg ${
              fullWidth ? 'inset-x-0' : 'right-0 w-44'
            }`}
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
                        ? 'bg-[#FFF3EB] text-[#B83800]'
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

  // Expanded 模式：詳情頁完整三格切換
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
            ? 'bg-[#FFF3EB] text-[#B83800] border-[#F0A882]'
            : status === 'maybe'
              ? 'bg-[#EFEFEB] text-[var(--color-text-primary)] border-[#BDBDB6]'
              : 'bg-[#F5F5F3] text-[var(--color-text-secondary)] border-[#D4D4D4]';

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
                  isActive && status === 'going'
                    ? 'text-[#B83800]/80'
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
