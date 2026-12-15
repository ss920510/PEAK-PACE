export function mapFirebaseErrorToZhTW(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';

  const map: Record<string, string> = {
    'auth/popup-closed-by-user': '您已關閉 Google 登入視窗，請再點一次重新登入。',
    'auth/cancelled-popup-request': '登入視窗已取消，請稍候再試。',
    'auth/popup-blocked':
      '瀏覽器阻擋了彈出視窗，請允許彈出視窗，或改以 Safari / Chrome 開啟本頁。',
    'auth/network-request-failed': '網路連線異常，請確認訊號或 Wi-Fi 後再試。',
    'auth/unauthorized-domain':
      '此網域尚未加入 Firebase 授權白名單，請聯繫管理員於 Firebase Auth 設定授權網域。',
    'auth/operation-not-allowed':
      'Firebase 尚未開啟 Google 登入方式，請管理員先至後台啟用。',
    'auth/user-disabled': '此帳號已被停用，請聯繫群組管理員。',
    'permission-denied':
      '存取權限不足（若為首次進入，請確認群組通關密語是否正確）。',
    'unavailable': '雲端資料庫暫時無法連線，請確認網路狀態後再試。',
    'failed-precondition':
      '資料庫查詢索引尚未建立完成，請聯繫管理員部署 firestore.indexes.json。',
    'resource-exhausted': '目前系統讀寫量已達今日免費額度上限，請明天再試。',
  };

  if (code === 'invalid-argument') {
    if (/maximum allowed size|too large|exceeds/i.test(message)) {
      return '資料容量超出上限，請更換較小的紀念照片或精簡備註內容。';
    }
    if (/Unsupported field value:\s*undefined/i.test(message)) {
      return '部分選填欄位格式異常（含空值定義），請重新整理頁面後再試。';
    }
    return '資料格式無法寫入雲端資料庫，請檢查日期、連結或照片格式後再試。';
  }

  if (code && map[code]) {
    return map[code];
  }

  if (message.includes('disallowed_useragent')) {
    return 'LINE 或社群內建瀏覽器無法使用 Google 登入，請點選「以預設瀏覽器開啟」。';
  }

  // 若為自訂中文錯誤訊息則直接回傳
  if (/[\u4e00-\u9fff]/.test(message)) {
    return message;
  }

  return '操作時發生異常，請確認網路連線後再試一次。';
}

export function isLineInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Line\//i.test(navigator.userAgent);
}

export function getLineShareUrl(): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set('openExternalBrowser', '1');
  return url.toString();
}
