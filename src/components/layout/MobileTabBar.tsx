import {
  CalendarDays,
  MessageSquare,
  Timer,
  UserCheck,
} from 'lucide-react';

export type MainTab = 'countdown' | 'activities' | 'chat' | 'mine';

interface MobileTabBarProps {
  activeTab: MainTab;
  onChange: (tab: MainTab) => void;
}

export function MobileTabBar({ activeTab, onChange }: MobileTabBarProps) {
  const items: Array<{
    key: MainTab;
    label: string;
    icon: typeof Timer;
  }> = [
    { key: 'countdown', label: '倒數', icon: Timer },
    { key: 'activities', label: '活動', icon: CalendarDays },
    { key: 'chat', label: '聊天室', icon: MessageSquare },
    { key: 'mine', label: '我的', icon: UserCheck },
  ];

  return (
    <nav
      aria-label="底部主分頁"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] pb-[min(env(safe-area-inset-bottom,0px),8px)] lg:hidden"
    >
      <div className="grid grid-cols-4">
        {items.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'text-[var(--accent-track)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <span className="absolute inset-x-4 top-0 h-[2px] bg-[var(--accent-track)]" />
              )}
              <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
