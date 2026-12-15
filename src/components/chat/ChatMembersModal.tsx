import { useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { AVATAR_PRESETS } from '../../data/avatarPresets';
import type { UserProfile } from '../../types/models';
import { PresetAvatarIcon, UserAvatar } from '../profile/UserAvatar';

interface ChatMembersModalProps {
  open: boolean;
  currentUid: string;
  members: UserProfile[];
  onClose: () => void;
  onAddMember: (displayName: string, avatarValue: string) => Promise<void>;
  onRenameMember: (uid: string, displayName: string) => Promise<void>;
  onRemoveMember: (uid: string) => Promise<void>;
}

export function ChatMembersModal({
  open,
  currentUid,
  members,
  onClose,
  onAddMember,
  onRenameMember,
  onRemoveMember,
}: ChatMembersModalProps) {
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState(AVATAR_PRESETS[0].id);
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || busy) return;
    setError(null);
    setBusy(true);
    try {
      await onAddMember(newName, newAvatar);
      setNewName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '新增成員失敗。');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveRename = async (uid: string) => {
    if (!editingName.trim() || busy) return;
    setError(null);
    setBusy(true);
    try {
      await onRenameMember(uid, editingName);
      setEditingUid(null);
      setEditingName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '修改名稱失敗。');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (member: UserProfile) => {
    const ok = window.confirm(`確定要移除成員「${member.displayName}」嗎？`);
    if (!ok) return;
    setError(null);
    setBusy(true);
    try {
      await onRemoveMember(member.uid);
    } catch (err) {
      setError(err instanceof Error ? err.message : '移除成員失敗。');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-members-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-md sm:rounded-[8px]"
      >
        {/* 頂部標題 */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--text-primary)]" />
            <h2
              id="chat-members-title"
              className="tabular-nums text-base font-bold text-[var(--text-primary)]"
            >
              聊天室成員（{members.length}）
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉成員管理"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pt-4 safe-pb">
          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {/* 新增成員表單 */}
          <form
            onSubmit={handleAdd}
            className="space-y-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3"
          >
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              新增聊天室成員
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={24}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="輸入朋友顯示名稱"
                className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !newName.trim()}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[8px] bg-[var(--accent-track)] px-3.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                新增
              </button>
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-0.5">
              {AVATAR_PRESETS.slice(0, 8).map((preset) => {
                const selected = newAvatar === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.label}
                    onClick={() => setNewAvatar(preset.id)}
                    style={{ backgroundColor: preset.bgColor }}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white transition ${
                      selected
                        ? 'ring-2 ring-[var(--text-primary)] ring-offset-1'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <PresetAvatarIcon
                      iconName={preset.iconName}
                      className="h-3.5 w-3.5"
                    />
                  </button>
                );
              })}
            </div>
          </form>

          {/* 現有成員清單（支援修改名稱與移除） */}
          <div className="divide-y divide-[var(--border-subtle)] rounded-[8px] border border-[var(--border-subtle)] bg-white">
            {members.map((member) => {
              const isSelf = member.uid === currentUid;
              const isEditing = editingUid === member.uid;

              return (
                <div
                  key={member.uid}
                  className="flex items-center justify-between gap-2 px-3 py-2.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <UserAvatar user={member} size="sm" />
                    {isEditing ? (
                      <input
                        type="text"
                        maxLength={24}
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleSaveRename(member.uid);
                          }
                        }}
                        className="h-8 min-w-0 flex-1 rounded-[6px] border border-[var(--text-primary)] bg-white px-2 text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    ) : (
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {member.displayName}
                        </span>
                        {isSelf && (
                          <span className="shrink-0 rounded-[4px] bg-[var(--bg-page)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                            我
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          disabled={busy || !editingName.trim()}
                          onClick={() => void handleSaveRename(member.uid)}
                          aria-label="儲存名稱"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[var(--accent-track)] text-white disabled:opacity-50"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUid(null);
                            setEditingName('');
                          }}
                          aria-label="取消編輯"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-label={`編輯 ${member.displayName}`}
                          onClick={() => {
                            setEditingUid(member.uid);
                            setEditingName(member.displayName);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            disabled={busy}
                            aria-label={`移除 ${member.displayName}`}
                            onClick={() => void handleRemove(member)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-red-50 hover:text-[var(--alert-deadline)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
