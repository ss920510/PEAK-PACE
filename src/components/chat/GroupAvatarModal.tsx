import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Check, Upload, X } from 'lucide-react';
import { AVATAR_PRESETS } from '../../data/avatarPresets';
import { compressAvatarToDataUrl } from '../../lib/avatarCompressor';
import type { AvatarType } from '../../types/models';
import { PresetAvatarIcon, UserAvatar } from '../profile/UserAvatar';

interface GroupAvatarModalProps {
  open: boolean;
  groupName: string;
  avatarType: AvatarType;
  avatarValue: string;
  onClose: () => void;
  onSave: (avatarType: AvatarType, avatarValue: string) => Promise<void>;
}

export function GroupAvatarModal({
  open,
  groupName,
  avatarType: initialType,
  avatarValue: initialValue,
  onClose,
  onSave,
}: GroupAvatarModalProps) {
  const [avatarType, setAvatarType] = useState<AvatarType>(initialType);
  const [avatarValue, setAvatarValue] = useState(initialValue);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setAvatarType(initialType);
    setAvatarValue(initialValue);
    setError(null);
  }, [open, initialType, initialValue]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setCompressing(true);
    setError(null);
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      setAvatarType('upload');
      setAvatarValue(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : '圖片處理失敗，請再試一次。');
    } finally {
      setCompressing(false);
    }
  };

  const handleSave = async () => {
    if (saving || compressing) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(avatarType, avatarValue);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新群組頭貼失敗。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-avatar-modal-title"
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:rounded-[8px]">
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-[var(--accent-track)]" />
            <h2
              id="group-avatar-modal-title"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              更換群組頭貼
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pt-4 safe-pb">
          {/* 目前預覽 ＋ 上傳圖片 */}
          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <UserAvatar
                user={{
                  displayName: groupName,
                  avatarType,
                  avatarValue,
                }}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                  {groupName}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  可上傳自訂照片或選擇下方運動圖示
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#D4D4D8] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{compressing ? '壓縮中…' : '上傳照片'}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </div>

          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {/* 預設運動圖示頭貼 */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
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
                    className={`relative flex flex-col items-center justify-center gap-1 rounded-[8px] border px-2 py-2.5 text-center transition ${
                      selected
                        ? 'border-[var(--accent-track)] bg-white'
                        : 'border-[var(--border-subtle)] bg-white hover:border-[#D4D4D8]'
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-1.5 top-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-track)] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                    <span
                      style={{ backgroundColor: preset.bgColor }}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-white"
                    >
                      <PresetAvatarIcon
                        iconName={preset.iconName}
                        className="h-4 w-4"
                      />
                    </span>
                    <span className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 底部動作鈕 */}
          <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-page)]"
            >
              取消
            </button>
            <button
              type="button"
              disabled={saving || compressing}
              onClick={() => void handleSave()}
              className="min-h-[42px] rounded-[8px] bg-[var(--accent-track)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
            >
              {saving ? '儲存中…' : '儲存頭貼'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
