import { CalendarDays, MessageSquare, Timer, User } from 'lucide-react';

export type MainTab = 'countdown' | 'activities' | 'chat' | 'mine';

interface BottomNavigationProps {
  activeTab: MainTab;
  hasUnreadChat?: boolean;
  immersiveDark?: boolean;
  onChange: (tab: MainTab) => void;
}

const NAV_ITEMS: Array<{
  key: MainTab;
  label: string;
  icon: typeof Timer;
}> = [
  { key: 'countdown', label: '挑戰', icon: Timer },
  { key: 'activities', label: '活動', icon: CalendarDays },
  { key: 'chat', label: '聊天室', icon: MessageSquare },
  { key: 'mine', label: '我的', icon: User },
];

export function BottomNavigation({
  activeTab,
  hasUnreadChat = false,
  immersiveDark = false,
  onChange,
}: BottomNavigationProps) {
  return (
    <nav
      aria-label="底部主導覽"
      className={`fixed inset-x-0 bottom-0 z-30 border-t safe-nav-pb lg:hidden ${
        immersiveDark
          ? 'border-white/10 bg-[#121313]/95 backdrop-blur-md'
          : 'border-[var(--color-border)] bg-[var(--color-bg-card)]'
      }`}
    >
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          const showDot = key === 'chat' && hasUnreadChat;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? immersiveDark
                    ? 'text-[var(--color-brand)]'
                    : 'text-[var(--color-brand-accessible)]'
                  : immersiveDark
                    ? 'text-neutral-400 hover:text-white'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2.5px] w-7 rounded-b-full bg-[var(--color-brand)]"
                />
              )}
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.85} />
                {showDot && (
                  <span
                    aria-label="有未讀訊息"
                    className={`absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-[var(--color-brand)] ring-2 ${
                      immersiveDark ? 'ring-[#121313]' : 'ring-white'
                    }`}
                  />
                )}
              </span>
              <span className="whitespace-nowrap leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
