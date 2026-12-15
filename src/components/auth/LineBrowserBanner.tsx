import { AlertTriangle, ExternalLink } from 'lucide-react';
import { getLineShareUrl, isLineInAppBrowser } from '../../lib/errorMessages';

export function LineBrowserBanner() {
  if (!isLineInAppBrowser()) {
    return null;
  }

  const externalUrl = getLineShareUrl();

  return (
    <div className="mb-4 rounded-[8px] border border-amber-300 bg-[#FFFBEB] p-3.5 text-left text-[#B45309]">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="space-y-2 text-xs leading-relaxed">
          <p className="font-bold">偵測到 LINE 內建瀏覽器</p>
          <p>
            Google 登入不支援在 LINE 內建視窗進行，請點選下方按鈕改以 Safari 或 Chrome 開啟。
          </p>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[8px] bg-[var(--text-primary)] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            改用外部瀏覽器開啟
          </a>
        </div>
      </div>
    </div>
  );
}
