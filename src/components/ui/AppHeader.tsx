import {
  CalendarDays,
  Eye,
  Plus,
  Timer,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import type { MainTab } from './BottomNavigation';
import type { UserProfile } from '../../types/models';
import { UserAvatar } from '../profile/UserAvatar';

interface AppHeaderProps {
  activeTab: MainTab;
  desktopMainTab: 'countdown' | 'activities' | 'mine';
  profile: UserProfile;
  isDemoMode: boolean;
  isOffline: boolean;
  immersiveDark?: boolean;
  onExitDemoMode: () => void;
  onChangeTab: (tab: MainTab) => void;
  onOpenCreateActivity: () => void;
  onOpenProfileModal: () => void;
}

const MOBILE_PAGE_TITLES: Record<MainTab, string | null> = {
  countdown: null, // 首頁顯示品牌 Logo + PEAK & PACE
  activities: '活動',
  chat: '聊天室',
  mine: '我的成就',
};

export function AppHeader({
  activeTab,
  desktopMainTab,
  profile,
  isDemoMode,
  isOffline,
  immersiveDark = false,
  onExitDemoMode,
  onChangeTab,
  onOpenCreateActivity,
  onOpenProfileModal,
}: AppHeaderProps) {
  const mobileTitle = MOBILE_PAGE_TITLES[activeTab];
  // 手機端將主要新增活動入口集中於「活動」頁面，讓挑戰首頁保持純粹期待感
  const showCreateAction = activeTab === 'activities';

  return (
    <div className="shrink-0">
      {isOffline && (
        <div
          role="status"
          className="flex items-center justify-center gap-1.5 bg-[var(--status-warning)] px-4 py-1.5 text-xs font-semibold text-white"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span>目前處於離線狀態，恢復連線後將自動同步</span>
        </div>
      )}

      {isDemoMode && (
        <div className="flex items-center justify-between gap-2 bg-[var(--color-bg-dark)] px-4 py-1 text-[11px] text-neutral-200">
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <Eye className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]" />
            <span className="truncate">本機預覽模式</span>
          </span>
          <button
            type="button"
            onClick={onExitDemoMode}
            className="shrink-0 rounded-[6px] border border-neutral-600 px-2 py-0.5 text-[11px] font-medium text-neutral-200 transition hover:bg-neutral-800"
          >
            連線設定
          </button>
        </div>
      )}

      <header
        className={`flex min-h-[52px] items-center justify-between gap-3 px-4 pb-2 safe-pt sm:px-5 lg:border-b lg:border-[var(--color-border)] lg:bg-[var(--color-bg-card)] lg:px-6 lg:text-[var(--color-text-primary)] ${
          immersiveDark
            ? 'border-b-0 bg-[#121313] text-white'
            : 'border-b border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-6">
          {/* 品牌識別（手機於首頁顯示完整 Logo，其餘頁顯示精簡 Logo ＋ 頁面標題；桌機常駐完整 Logo） */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => onChangeTab('countdown')}
              aria-label="回到挑戰首頁"
              className="inline-flex min-h-[36px] min-w-0 items-center gap-2 text-left transition hover:opacity-80"
            >
              <img
                src={`${import.meta.env.BASE_URL}icons/icon.svg`}
                alt="PEAK & PACE"
                className="h-7 w-7 shrink-0 rounded-[6px]"
              />
              <span
                style={{ letterSpacing: '0.06em' }}
                className={`truncate text-[15px] font-bold lg:inline lg:text-base lg:text-[var(--color-text-primary)] ${
                  immersiveDark
                    ? 'text-white'
                    : 'text-[var(--color-text-primary)]'
                } ${mobileTitle ? 'hidden' : 'inline'}`}
              >
                PEAK &amp; PACE
              </span>
            </button>

            {mobileTitle && (
              <h1 className="truncate text-base font-bold text-[var(--color-text-primary)] lg:hidden">
                {mobileTitle}
              </h1>
            )}
          </div>

          {/* 桌機版主分頁切換（挑戰 / 活動 / 我的；右側常駐聊天室） */}
          <nav
            aria-label="主要導覽"
            className="hidden items-center gap-1 rounded-[10px] bg-[var(--color-bg-page)] p-1 lg:inline-flex"
          >
            {(
              [
                { key: 'countdown', label: '挑戰', icon: Timer },
                { key: 'activities', label: '活動', icon: CalendarDays },
                { key: 'mine', label: '我的', icon: UserCheck },
              ] as const
            ).map(({ key, label, icon: Icon }) => {
              const active = desktopMainTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeTab(key)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-[8px] px-3.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-[var(--color-brand)]' : ''
                    }`}
                    strokeWidth={2.1}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* 新增活動按鈕：手機僅於挑戰／活動頁顯示；桌機常駐 */}
          <button
            type="button"
            onClick={onOpenCreateActivity}
            className={`min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-[var(--color-brand-accessible)] px-3.5 text-xs font-semibold text-white transition hover:bg-[var(--color-brand-hover)] sm:text-sm ${
              showCreateAction ? 'inline-flex' : 'hidden lg:inline-flex'
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={2.3} />
            <span>新增活動</span>
          </button>

          {/* 個人頭貼僅於桌機顯示，避免手機端與底部「我的」重複 */}
          <button
            type="button"
            onClick={onOpenProfileModal}
            aria-label="個人頭貼與帳號設定"
            className="hidden min-h-[40px] items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-[var(--color-text-primary)] transition hover:border-[var(--color-border-strong)] lg:inline-flex"
          >
            <UserAvatar user={profile} size="xs" />
            <span className="max-w-[96px] truncate">{profile.displayName}</span>
          </button>
        </div>
      </header>
    </div>
  );
}
