import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Camera,
  Check,
  LogOut,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { AVATAR_PRESETS } from '../../data/avatarPresets';
import { compressAvatarToDataUrl } from '../../lib/avatarCompressor';
import type { UserProfile } from '../../types/models';
import { PresetAvatarIcon, UserAvatar } from './UserAvatar';

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  copiedShare: boolean;
  onClose: () => void;
  onCopyShareLink: () => void;
  onSignOut: () => void;
  onSave: (
    patch: Pick<UserProfile, 'displayName' | 'avatarType' | 'avatarValue'>
  ) => Promise<void>;
}

export function ProfileModal({
  open,
  profile,
  copiedShare,
  onClose,
  onCopyShareLink,
  onSignOut,
  onSave,
}: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [avatarType, setAvatarType] = useState<'preset' | 'upload'>(
    profile.avatarType
  );
  const [avatarValue, setAvatarValue] = useState(profile.avatarValue);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setDisplayName(profile.displayName);
    setAvatarType(profile.avatarType);
    setAvatarValue(profile.avatarValue);
    setError(null);
  }, [open, profile]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCompressing(true);
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      setAvatarType('upload');
      setAvatarValue(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '圖片處理失敗，請換一張再試。'
      );
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) {
      setError('請輸入顯示名稱。');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave({
        displayName: cleanName,
        avatarType,
        avatarValue,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '儲存個人設定失敗，請稍後再試。'
      );
    } finally {
      setSaving(false);
    }
  };

  const previewUser = {
    displayName: displayName || profile.displayName,
    avatarType,
    avatarValue,
  };

  const uploadedSizeKb =
    avatarType === 'upload'
      ? Math.round((avatarValue.length / 1024) * 10) / 10
      : null;

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-md sm:rounded-[8px]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <h2
            id="profile-modal-title"
            className="text-base font-bold text-[var(--text-primary)]"
          >
            個人設定
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="thin-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-4"
        >
          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {/* 頭貼預覽與上傳 */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <UserAvatar user={previewUser} size="xl" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="上傳自訂頭貼照片"
                className="absolute -bottom-1 -right-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white bg-[var(--text-primary)] text-white"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex-1 space-y-1">
              <button
                type="button"
                disabled={compressing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[#D4D4D8]"
              >
                <Upload className="h-3.5 w-3.5" />
                {compressing ? '圖片壓縮中…' : '上傳自訂頭貼'}
              </button>
              <p className="tabular-nums text-[11px] text-[var(--text-secondary)]">
                {uploadedSizeKb !== null
                  ? `已壓縮為輕量頭貼（約 ${uploadedSizeKb} KB）`
                  : '自動裁切為 128×128 輕量圖檔'}
              </p>
            </div>
          </div>

          {/* 顯示名稱 */}
          <div>
            <label
              htmlFor="profile-display-name"
              className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
            >
              顯示名稱（1～24 字）
            </label>
            <input
              id="profile-display-name"
              type="text"
              maxLength={24}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="輸入顯示名稱"
              className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
          </div>

          {/* 內建單色線條預設頭貼 */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
              預設圖示頭貼
            </p>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_PRESETS.map((preset) => {
                const selected =
                  avatarType === 'preset' && avatarValue === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAvatarType('preset');
                      setAvatarValue(preset.id);
                    }}
                    className={`relative flex flex-col items-center gap-1 rounded-[8px] border p-2 transition ${
                      selected
                        ? 'border-[var(--accent-track)] bg-[var(--bg-page)]'
                        : 'border-[var(--border-subtle)] bg-white hover:border-[#D4D4D8]'
                    }`}
                  >
                    <div
                      style={{ backgroundColor: preset.bgColor }}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-white"
                    >
                      <PresetAvatarIcon
                        iconName={preset.iconName}
                        className="h-4 w-4"
                      />
                    </div>
                    <span className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                      {preset.label}
                    </span>
                    {selected && (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-track)] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 儲存與取消 */}
          <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving || compressing}
              className="min-h-[42px] rounded-[8px] bg-[var(--accent-track)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
            >
              {saving ? '儲存中…' : '儲存設定'}
            </button>
          </div>

          {/* 帳號操作 */}
          <div className="border-t border-[var(--border-subtle)] pt-4 safe-pb">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCopyShareLink}
                className="flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-page)]"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--cat-hiking-text)]" />
                    已複製連結
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    複製邀請連結
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--alert-deadline)] hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                登出帳號
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
