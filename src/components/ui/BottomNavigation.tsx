import { CalendarDays, Flag, MessageSquare, User } from 'lucide-react';

export type MainTab = 'countdown' | 'activities' | 'chat' | 'mine';

interface BottomNavigationProps {
  activeTab: MainTab;
  unreadChatCount?: number;
  onChange: (tab: MainTab) => void;
}

const NAV_ITEMS: Array<{
  key: MainTab;
  label: string;
  icon: typeof Flag;
}> = [
  { key: 'countdown', label: '挑戰', icon: Flag },
  { key: 'activities', label: '活動', icon: CalendarDays },
  { key: 'chat', label: '聊天室', icon: MessageSquare },
  { key: 'mine', label: '我的', icon: User },
];

export function BottomNavigation({
  activeTab,
  unreadChatCount = 0,
  onChange,
}: BottomNavigationProps) {
  return (
    <nav
      aria-label="底部主導覽"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-bg-card)] safe-nav-pb lg:hidden"
    >
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          const showBadge = key === 'chat' && unreadChatCount > 0;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? 'text-[var(--color-brand-accessible)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-5 top-0 h-[2.5px] rounded-b-full bg-[var(--color-brand)]"
                />
              )}
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.85} />
                {showBadge && (
                  <span className="tabular-nums absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-brand-accessible)] px-1 text-[10px] font-bold leading-none text-white">
                    {unreadChatCount > 99 ? '99+' : unreadChatCount}
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
