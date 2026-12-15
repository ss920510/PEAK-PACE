import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Eye,
  Flag,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { sha256Hex } from '../../lib/crypto';
import { LineBrowserBanner } from './LineBrowserBanner';

export function LoginGate() {
  const {
    phase,
    firebaseUser,
    authError,
    clearError,
    signInWithGoogle,
    verifyPasscode,
    signOut,
    enterDemoMode,
  } = useAuth();

  const [passcode, setPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [hashInput, setHashInput] = useState('');
  const [hashOutput, setHashOutput] = useState('');
  const [copiedHash, setCopiedHash] = useState(false);

  const handlePasscodeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || submitting) return;
    setSubmitting(true);
    try {
      await verifyPasscode(passcode);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateHash = async () => {
    if (!hashInput.trim()) return;
    const hex = await sha256Hex(hashInput);
    setHashOutput(hex);
    setCopiedHash(false);
  };

  const handleCopyHash = async () => {
    if (!hashOutput) return;
    await navigator.clipboard.writeText(hashOutput);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  if (phase === 'loading') {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-page)] px-6">
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          載入中，正在確認登入狀態…
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-page)] px-4 py-8 safe-pb">
      <div className="w-full max-w-md rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--text-primary)] text-white">
            <Flag className="h-4 w-4" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-[0.06em] text-[var(--text-primary)]">
              PEAK & PACE
            </h1>
            <p className="tabular-nums text-xs text-[var(--text-secondary)]">
              馬拉松・百岳・HYROX・賽事倒數與即時同步
            </p>
          </div>
        </div>

        <LineBrowserBanner />

        {authError && (
          <div className="mb-4 rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[var(--alert-deadline)]">
            {authError}
          </div>
        )}

        {phase === 'unconfigured' && (
          <div className="space-y-4">
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <p className="font-semibold">尚未偵測到 Firebase 環境變數</p>
              <p className="mt-1 text-[var(--text-secondary)]">
                請複製{' '}
                <code className="rounded border border-[var(--border-subtle)] bg-white px-1 py-0.5 font-mono text-[11px]">
                  .env.example
                </code>{' '}
                為{' '}
                <code className="rounded border border-[var(--border-subtle)] bg-white px-1 py-0.5 font-mono text-[11px]">
                  .env.local
                </code>{' '}
                並填入 Firebase 設定後重新整理，或先進入本機預覽模式檢查介面。
              </p>
            </div>

            <button
              type="button"
              onClick={enterDemoMode}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[8px] bg-[var(--accent-track)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)]"
            >
              <Eye className="h-4 w-4" />
              先以本機預覽模式開啟 PEAK & PACE
            </button>

            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <KeyRound className="h-3.5 w-3.5" />
                管理員輔助：通關密語 SHA-256 雜湊
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                將雜湊值填入 Firestore 文件{' '}
                <code className="rounded border border-[var(--border-subtle)] bg-white px-1 py-0.5 font-mono">
                  config/secret
                </code>{' '}
                的{' '}
                <code className="rounded border border-[var(--border-subtle)] bg-white px-1 py-0.5 font-mono">
                  passcodeHash
                </code>
                。
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value)}
                  placeholder="輸入自訂通關密語"
                  className="min-h-[42px] flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleGenerateHash}
                  className="min-h-[42px] shrink-0 rounded-[8px] bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-white"
                >
                  產生
                </button>
              </div>
              {hashOutput && (
                <div className="mt-2 flex items-center gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-white p-2">
                  <code className="flex-1 break-all font-mono text-[11px] text-[var(--text-primary)]">
                    {hashOutput}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyHash}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {copiedHash ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        已複製
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        複製
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'signed_out' && (
          <div className="space-y-3.5">
            <button
              type="button"
              onClick={() => {
                clearError();
                void signInWithGoogle();
              }}
              className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[#D4D4D8] hover:bg-[var(--bg-page)]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.29v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.32a7.2 7.2 0 0 1 0-4.64V6.58H1.29a12 12 0 0 0 0 10.84l4.01-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.58l4.01 3.1c.94-2.83 3.58-4.93 6.7-4.93Z"
                />
              </svg>
              使用 Google 帳號登入
            </button>

            <div className="flex items-start gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
              <span>
                首次登入需輸入一次私密通關密語；進入後手機與桌機自動同步同一身分。
              </span>
            </div>
          </div>
        )}

        {phase === 'needs_passcode' && (
          <form onSubmit={handlePasscodeSubmit} className="space-y-3.5">
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs text-[var(--text-primary)]">
              <p className="font-semibold">
                已登入：{firebaseUser?.displayName || '成員'}
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                首次進入請輸入約定的通關密語，驗證通過後往後免重複輸入。
              </p>
            </div>

            <div>
              <label
                htmlFor="group-passcode"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
              >
                通關密語
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  id="group-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (authError) clearError();
                  }}
                  placeholder="請輸入通關密語"
                  autoComplete="off"
                  className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-white pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !passcode.trim()}
              className="flex min-h-[46px] w-full items-center justify-center rounded-[8px] bg-[var(--accent-track)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
            >
              {submitting ? '驗證中…' : '驗證並進入 PEAK & PACE'}
            </button>

            <button
              type="button"
              onClick={() => void signOut()}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[8px] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              切換其他 Google 帳號
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
