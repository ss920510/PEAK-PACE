import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { ImagePlus, Loader2, RefreshCw, Trash2, Waves, X } from 'lucide-react';
import {
  SPORT_CATEGORIES,
  type Activity,
  type ActivityFormInput,
  type PeakInfo,
  type SportCategory,
} from '../../types/models';
import { compressMemoryPhotoToDataUrl } from '../../lib/avatarCompressor';
import { toDateInputValue, toDateTimeLocalValue } from '../../lib/dateUtils';
import { CATEGORY_ICON_MAP } from './CategoryFilter';
import { PeakSelector } from './PeakSelector';

interface ActivityFormModalProps {
  open: boolean;
  editingActivity?: Activity | null;
  initialDate?: string | null;
  onClose: () => void;
  onSubmit: (input: ActivityFormInput) => Promise<void>;
}

const CATEGORY_KEYS: SportCategory[] = [
  'marathon',
  'hiking',
  'harco',
  'weight',
  'other',
];

function getDefaultDateTime(): string {
  const next = new Date(2027, 3, 10, 6, 30);
  if (next.getTime() < Date.now()) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 30);
    fallback.setHours(6, 30, 0, 0);
    return toDateTimeLocalValue(fallback);
  }
  return toDateTimeLocalValue(next);
}

export function ActivityFormModal({
  open,
  editingActivity,
  initialDate,
  onClose,
  onSubmit,
}: ActivityFormModalProps) {
  const [category, setCategory] = useState<SportCategory>('marathon');
  const [customSportName, setCustomSportName] = useState('');
  const [peakInfo, setPeakInfo] = useState<PeakInfo | null>(null);
  const [title, setTitle] = useState('');
  const [dateTimeValue, setDateTimeValue] = useState(getDefaultDateTime);
  const [endDateValue, setEndDateValue] = useState('');
  const [deadlineValue, setDeadlineValue] = useState('');
  const [location, setLocation] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [description, setDescription] = useState('');
  const [memoryPhotoUrl, setMemoryPhotoUrl] = useState<string | null>(null);
  const [photoCompressing, setPhotoCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingActivity) {
      setCategory(editingActivity.category);
      setCustomSportName(editingActivity.customSportName || '');
      setPeakInfo(editingActivity.peakInfo || null);
      setTitle(editingActivity.title);
      setDateTimeValue(toDateTimeLocalValue(editingActivity.eventDate));
      setEndDateValue(
        editingActivity.endDate ? toDateInputValue(editingActivity.endDate) : ''
      );
      setDeadlineValue(
        editingActivity.registrationDeadline
          ? toDateInputValue(editingActivity.registrationDeadline)
          : ''
      );
      setLocation(editingActivity.location);
      setLocationUrl(editingActivity.locationUrl || '');
      setDescription(editingActivity.description);
      setMemoryPhotoUrl(editingActivity.memoryPhotoUrl ?? null);
    } else {
      setCategory('marathon');
      setCustomSportName('');
      setPeakInfo(null);
      setTitle('');
      setDateTimeValue(
        initialDate ? `${initialDate}T07:00` : getDefaultDateTime()
      );
      setEndDateValue('');
      setDeadlineValue('');
      setLocation('');
      setLocationUrl('');
      setDescription('');
      setMemoryPhotoUrl(null);
    }
    setError(null);
  }, [open, editingActivity, initialDate]);

  const handleSelectMemoryPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPhotoCompressing(true);
    try {
      const dataUrl = await compressMemoryPhotoToDataUrl(file);
      setMemoryPhotoUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '紀念照片處理失敗，請更換一張再試。'
      );
    } finally {
      setPhotoCompressing(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  if (!open) return null;

  const handlePeakAutoFill = (peak: PeakInfo) => {
    if (!title.trim()) {
      setTitle(`${peak.name}`);
    }
    if (!location.trim() && peak.county) {
      setLocation(`${peak.county}・${peak.name}登山口`);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    const cleanLocation = location.trim();
    const cleanCustomSport = customSportName.trim();
    const cleanLocationUrl = locationUrl.trim();

    if (!cleanTitle) {
      setError('請輸入活動名稱。');
      return;
    }
    if (cleanTitle.length > 60) {
      setError('活動名稱最多 60 個字，請縮短後再送出。');
      return;
    }
    if (category === 'other' && !cleanCustomSport) {
      setError('選擇「其他」分類時，請輸入自訂運動名稱。');
      return;
    }
    if (category === 'other' && cleanCustomSport.length > 20) {
      setError('自訂運動名稱最多 20 個字，請縮短後再送出。');
      return;
    }
    if (!dateTimeValue) {
      setError('請選擇活動日期與時間。');
      return;
    }
    const parsedDate = new Date(dateTimeValue);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('活動日期格式無效，請重新選擇。');
      return;
    }

    let parsedEndDate: Date | null = null;
    if (endDateValue) {
      const [ey, em, ed] = endDateValue.split('-').map(Number);
      parsedEndDate = new Date(ey, em - 1, ed, 18, 0, 0);
      if (Number.isNaN(parsedEndDate.getTime())) {
        setError('結束日期格式無效。');
        return;
      }
      const startDay = new Date(
        parsedDate.getFullYear(),
        parsedDate.getMonth(),
        parsedDate.getDate()
      ).getTime();
      const endDay = new Date(ey, em - 1, ed).getTime();
      if (endDay < startDay) {
        setError('結束日期不可早於開始日期。');
        return;
      }
    }

    let parsedDeadline: Date | null = null;
    if (deadlineValue) {
      const [y, m, d] = deadlineValue.split('-').map(Number);
      parsedDeadline = new Date(y, m - 1, d, 23, 59, 0);
      if (Number.isNaN(parsedDeadline.getTime())) {
        setError('報名／抽籤期限格式無效。');
        return;
      }
    }

    if (!cleanLocation) {
      setError('請輸入地點。');
      return;
    }
    if (cleanLocation.length > 100) {
      setError('地點最多 100 個字，請縮短後再送出。');
      return;
    }
    if (description.trim().length > 2000) {
      setError('備註最多 2000 個字，請精簡後再送出。');
      return;
    }
    if (cleanLocationUrl && !cleanLocationUrl.startsWith('https://')) {
      setError('地圖連結須以 https:// 開頭，或留空不填。');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: cleanTitle,
        category,
        customSportName: category === 'other' ? cleanCustomSport : null,
        peakInfo: category === 'hiking' ? peakInfo : null,
        eventDate: parsedDate,
        endDate: parsedEndDate,
        registrationDeadline: parsedDeadline,
        location: cleanLocation,
        locationUrl: cleanLocationUrl || null,
        description: description.trim(),
        memoryPhotoUrl,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '儲存失敗，請再試一次。'
      );
    } finally {
      setSaving(false);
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
        aria-labelledby="activity-form-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-xl sm:rounded-[8px]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <h2
            id="activity-form-title"
            className="text-base font-bold text-[var(--text-primary)]"
          >
            {editingActivity ? '編輯活動' : '新增活動'}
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
          className="thin-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4"
        >
          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {/* 運動分類 */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
              挑戰類型
            </label>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {CATEGORY_KEYS.map((key) => {
                const meta = SPORT_CATEGORIES[key];
                const Icon = CATEGORY_ICON_MAP[key];
                const isSwimQuick =
                  category === 'other' &&
                  /泳|swim/i.test(customSportName.trim());
                const active =
                  key === 'other' ? category === 'other' && !isSwimQuick : category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setCategory(key);
                      if (key === 'other' && isSwimQuick) {
                        setCustomSportName('');
                      }
                    }}
                    className={`flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border px-2 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)] text-white'
                        : 'border-[var(--color-border)] bg-white text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                    <span>{key === 'hiking' ? '登山' : meta.label}</span>
                  </button>
                );
              })}

              {/* 游泳快捷分類（相容既有 firestore.rules：底層寫入 other + 游泳） */}
              <button
                type="button"
                onClick={() => {
                  setCategory('other');
                  setCustomSportName('游泳');
                }}
                className={`flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border px-2 py-2 text-xs font-semibold transition ${
                  category === 'other' &&
                  /泳|swim/i.test(customSportName.trim())
                    ? 'border-[var(--cat-swimming-color)] bg-[var(--cat-swimming-text)] text-white'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                <Waves className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                <span>游泳</span>
              </button>
            </div>
          </div>

          {category === 'hiking' && (
            <PeakSelector
              value={peakInfo}
              onChange={setPeakInfo}
              onSelectAutoFill={handlePeakAutoFill}
            />
          )}

          {category === 'other' && (
            <div>
              <label
                htmlFor="custom-sport-name"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
              >
                自訂運動名稱 <span className="text-[var(--alert-deadline)]">*</span>
              </label>
              <input
                id="custom-sport-name"
                type="text"
                maxLength={20}
                value={customSportName}
                onChange={(e) => setCustomSportName(e.target.value)}
                placeholder="例如：鐵人三項、越野跑、羽球、攀岩"
                className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
              />
            </div>
          )}

          {/* 名稱 */}
          <div>
            <label
              htmlFor="activity-title"
              className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
            >
              挑戰名稱 <span className="text-[var(--alert-deadline)]">*</span>
            </label>
            <input
              id="activity-title"
              type="text"
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：2027 臺北馬拉松、玉山主峰二日、HYROX 台北雙人組"
              className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
          </div>

          {/* 開始日期時間 與 結束日期（跨日選填） */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="activity-datetime"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
              >
                開始日期與時間 <span className="text-[var(--alert-deadline)]">*</span>
              </label>
              <input
                id="activity-datetime"
                type="datetime-local"
                value={dateTimeValue}
                onChange={(e) => setDateTimeValue(e.target.value)}
                className="tabular-nums min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="activity-end-date"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
              >
                結束日期（選填，跨日活動）
              </label>
              <input
                id="activity-end-date"
                type="date"
                value={endDateValue}
                onChange={(e) => setEndDateValue(e.target.value)}
                className="tabular-nums min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* 報名／抽籤期限 */}
          <div>
            <label
              htmlFor="activity-deadline"
              className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
            >
              報名／抽籤期限（選填，自動倒數）
            </label>
            <input
              id="activity-deadline"
              type="date"
              value={deadlineValue}
              onChange={(e) => setDeadlineValue(e.target.value)}
              className="tabular-nums min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
          </div>

          {/* 地點與地圖 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="activity-location"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
              >
                地點 <span className="text-[var(--alert-deadline)]">*</span>
              </label>
              <input
                id="activity-location"
                type="text"
                maxLength={100}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="例如：南港展覽館、塔塔加登山口"
                className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="activity-map-url"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
              >
                Google 地圖連結（選填）
              </label>
              <input
                id="activity-map-url"
                type="url"
                value={locationUrl}
                onChange={(e) => setLocationUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* 備註說明 */}
          <div>
            <label
              htmlFor="activity-desc"
              className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
            >
              備註（目標成績、抽籤方式、裝備或交通）
            </label>
            <textarea
              id="activity-desc"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="填寫抽籤門檻、配速目標、住宿或裝備備註…"
              className="w-full rounded-[8px] border border-[var(--border-subtle)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
          </div>

          {/* 活動紀念照片（單張 16:9，供已完成活動於首頁共同回憶明信片呈現） */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                紀念照片（選填，自動裁切為 16:9）
              </label>
              <span className="text-[11px] text-[var(--text-secondary)]">
                單張紀念照
              </span>
            </div>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleSelectMemoryPhoto(e)}
              className="hidden"
            />

            {memoryPhotoUrl ? (
              <div className="space-y-2">
                <div className="aspect-[16/9] w-full overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-neutral-900">
                  <img
                    src={memoryPhotoUrl}
                    alt="活動紀念照片預覽"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={photoCompressing}
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-page)] disabled:opacity-50"
                  >
                    {photoCompressing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    <span>{photoCompressing ? '處理中…' : '更換照片'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={photoCompressing}
                    onClick={() => setMemoryPhotoUrl(null)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-white px-3.5 text-xs font-semibold text-[var(--status-danger)] transition hover:bg-[var(--status-danger-bg)] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>移除照片</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={photoCompressing}
                onClick={() => photoInputRef.current?.click()}
                className="flex min-h-[92px] w-full flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-[var(--color-border-strong)] bg-[var(--bg-page)] px-4 py-4 text-center transition hover:bg-[var(--color-bg-subtle)] disabled:opacity-50"
              >
                {photoCompressing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-[var(--text-secondary)]" />
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      正在裁切與壓縮照片…
                    </span>
                  </>
                ) : (
                  <>
                    <ImagePlus
                      className="h-5 w-5 text-[var(--text-secondary)]"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      上傳活動紀念照片
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      完賽後將以 16:9 明信片呈現於首頁共同回憶
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3.5 safe-pb">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-[8px] bg-[var(--accent-track)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
            >
              {saving
                ? '儲存中…'
                : editingActivity
                  ? '儲存變更'
                  : '加入年表'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
