const MAX_AVATAR_BYTES = 28_000;
const TARGET_SIZE = 128;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('無法讀取圖片檔案，請改選 JPG、PNG 或 WebP 格式。'));
    };
    img.src = url;
  });
}

/**
 * 將使用者上傳的圖片置中裁切為正方形並縮放至 128x128，壓縮成輕量 WebP/JPEG Data URL（約 5~15KB）
 * 直接存入 Firestore users 文件，免除 Cloud Storage 綁卡與額外請求成本。
 */
export async function compressAvatarToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('請選擇圖片檔案（支援 JPG、PNG、WebP）。');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('原始圖片超過 15 MB，請選擇較小的圖片。');
  }

  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_SIZE;
  canvas.height = TARGET_SIZE;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('您的瀏覽器不支援圖片壓縮功能，請改用內建預設頭貼。');
  }

  const minSide = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - minSide) / 2;
  const sy = (img.naturalHeight - minSide) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, TARGET_SIZE, TARGET_SIZE);
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, TARGET_SIZE, TARGET_SIZE);

  // 優先嘗試 WebP，不支援或體積過大時逐步降品質並退回 JPEG
  const formats: Array<{ mime: string; qualities: number[] }> = [
    { mime: 'image/webp', qualities: [0.82, 0.7, 0.58, 0.45] },
    { mime: 'image/jpeg', qualities: [0.78, 0.65, 0.52, 0.4] },
  ];

  for (const { mime, qualities } of formats) {
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL(mime, q);
      if (dataUrl.length <= MAX_AVATAR_BYTES) {
        return dataUrl;
      }
    }
  }

  throw new Error('圖片壓縮後仍超過容量上限，請更換一張較單純的頭貼照片。');
}

const MAX_CHAT_IMAGE_BYTES = 240_000;
const MAX_CHAT_DIMENSION = 960;

/**
 * 將聊天室上傳的照片等比縮小至最長邊 <= 960px 並壓縮為輕量 WebP/JPEG Data URL（<= 240KB）
 * 免除 Cloud Storage 綁卡門檻，同時保持清晰可讀。
 */
export async function compressChatImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('請選擇圖片檔案（支援 JPG、PNG、WebP）。');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('原始照片超過 20 MB，請選擇較小的圖片。');
  }

  const img = await loadImage(file);
  const scale = Math.min(
    1,
    MAX_CHAT_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight)
  );
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('您的瀏覽器不支援圖片壓縮功能。');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const formats: Array<{ mime: string; qualities: number[] }> = [
    { mime: 'image/webp', qualities: [0.8, 0.68, 0.55, 0.42] },
    { mime: 'image/jpeg', qualities: [0.76, 0.62, 0.48, 0.36] },
  ];

  for (const { mime, qualities } of formats) {
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL(mime, q);
      if (dataUrl.length <= MAX_CHAT_IMAGE_BYTES) {
        return dataUrl;
      }
    }
  }

  throw new Error('照片壓縮後仍超過容量上限，請改選解析度較低的照片。');
}

const MAX_MEMORY_PHOTO_BYTES = 180_000;
const MEMORY_PHOTO_WIDTH = 800;
const MEMORY_PHOTO_HEIGHT = 450;

/**
 * 將活動紀念照片置中裁切為 16:9（800×450）並壓縮為輕量 WebP/JPEG Data URL（<= 180KB）
 * 沿用既有零 Cloud Storage 策略，直接存入 Firestore activities 文件。
 */
export async function compressMemoryPhotoToDataUrl(
  file: File
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('請選擇圖片檔案（支援 JPG、PNG、WebP）。');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('原始照片超過 20 MB，請選擇較小的圖片。');
  }

  const img = await loadImage(file);
  const targetRatio = MEMORY_PHOTO_WIDTH / MEMORY_PHOTO_HEIGHT;
  const srcRatio = img.naturalWidth / img.naturalHeight;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (srcRatio > targetRatio) {
    // 來源較寬：左右置中裁切
    sw = Math.round(img.naturalHeight * targetRatio);
    sx = Math.round((img.naturalWidth - sw) / 2);
  } else {
    // 來源較高：上下置中裁切
    sh = Math.round(img.naturalWidth / targetRatio);
    sy = Math.round((img.naturalHeight - sh) / 2);
  }

  const canvas = document.createElement('canvas');
  canvas.width = MEMORY_PHOTO_WIDTH;
  canvas.height = MEMORY_PHOTO_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('您的瀏覽器不支援圖片壓縮功能。');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#171717';
  ctx.fillRect(0, 0, MEMORY_PHOTO_WIDTH, MEMORY_PHOTO_HEIGHT);
  ctx.drawImage(
    img,
    sx,
    sy,
    sw,
    sh,
    0,
    0,
    MEMORY_PHOTO_WIDTH,
    MEMORY_PHOTO_HEIGHT
  );

  const formats: Array<{ mime: string; qualities: number[] }> = [
    { mime: 'image/webp', qualities: [0.82, 0.72, 0.6, 0.48, 0.38] },
    { mime: 'image/jpeg', qualities: [0.78, 0.66, 0.54, 0.42, 0.34] },
  ];

  for (const { mime, qualities } of formats) {
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL(mime, q);
      if (dataUrl.length <= MAX_MEMORY_PHOTO_BYTES) {
        return dataUrl;
      }
    }
  }

  throw new Error('照片壓縮後仍超過容量上限，請更換一張較精簡的照片。');
}
