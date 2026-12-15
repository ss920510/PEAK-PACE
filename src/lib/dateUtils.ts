const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * 台灣直覺日期時間格式，例：2027/05/15（六）06:30
 */
export function formatActivityDateTime(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const w = WEEKDAYS[date.getDay()];
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${y}/${m}/${d}（${w}）${hh}:${mm}`;
}

/**
 * 精簡日期格式，例：2027/05/15（六）
 */
export function formatDateOnly(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const w = WEEKDAYS[date.getDay()];
  return `${y}/${m}/${d}（${w}）`;
}

/**
 * 精簡日期時間格式（年表卡片使用），例：05/15（六）06:30
 */
export function formatShortActivityDateTime(date: Date): string {
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const w = WEEKDAYS[date.getDay()];
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${m}/${d}（${w}）${hh}:${mm}`;
}

/**
 * 判斷是否為跨日活動（結束日期晚於開始日期的自然日）
 */
export function isMultiDayEvent(start: Date, end?: Date | null): boolean {
  if (!end) return false;
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return e.getTime() > s.getTime();
}

/**
 * 格式化活動日期（若為跨日則顯示「開始日 - 結束日」，例如 06/12 - 06/13 或 2027/06/12 - 06/13）
 */
export function formatActivityDateRange(
  start: Date,
  end?: Date | null,
  includeYear = false
): string {
  if (isMultiDayEvent(start, end) && end) {
    const sy = start.getFullYear();
    const sm = pad2(start.getMonth() + 1);
    const sd = pad2(start.getDate());
    const ey = end.getFullYear();
    const em = pad2(end.getMonth() + 1);
    const ed = pad2(end.getDate());
    if (includeYear) {
      return sy === ey
        ? `${sy}/${sm}/${sd} - ${em}/${ed}`
        : `${sy}/${sm}/${sd} - ${ey}/${em}/${ed}`;
    }
    return sy === ey ? `${sm}/${sd} - ${em}/${ed}` : `${sy}/${sm}/${sd} - ${ey}/${em}/${ed}`;
  }
  return includeYear
    ? formatActivityDateTime(start)
    : formatShortActivityDateTime(start);
}

/**
 * 計算距離報名／抽籤截止的天數（依自然日計算）
 */
export function getDeadlineCountdown(deadline: Date): {
  daysLeft: number;
  label: string;
  isUrgent: boolean;
  isExpired: boolean;
} {
  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const targetStart = new Date(
    deadline.getFullYear(),
    deadline.getMonth(),
    deadline.getDate()
  ).getTime();

  const daysLeft = Math.round((targetStart - todayStart) / (24 * 60 * 60 * 1000));

  if (daysLeft < 0) {
    return {
      daysLeft,
      label: `已截止 ${Math.abs(daysLeft)} 天`,
      isUrgent: false,
      isExpired: true,
    };
  }
  if (daysLeft === 0) {
    return {
      daysLeft: 0,
      label: '今天截止',
      isUrgent: true,
      isExpired: false,
    };
  }
  return {
    daysLeft,
    label: `倒數 ${daysLeft} 天`,
    isUrgent: daysLeft <= 14,
    isExpired: false,
  };
}

/**
 * 聊天訊息相對時間格式，例：今日 14:30、昨日 21:15、12/10 08:20
 */
export function formatChatTimestamp(date: Date): string {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);

  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());

  if (date >= todayStart) {
    return `今日 ${hh}:${mm}`;
  }
  if (date >= yesterdayStart) {
    return `昨日 ${hh}:${mm}`;
  }
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${m}/${d} ${hh}:${mm}`;
}

/**
 * 將 Date 轉為 HTML datetime-local 輸入值（YYYY-MM-DDTHH:mm）
 */
export function toDateTimeLocalValue(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

/**
 * 將 Date 轉為 HTML date 輸入值（YYYY-MM-DD）
 */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

/**
 * 檢查活動是否已結束（超過開始時間 6 小時視為歷史活動）
 */
export function isPastActivity(eventDate: Date): boolean {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  return eventDate.getTime() < cutoff;
}
