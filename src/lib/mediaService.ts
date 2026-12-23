import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

const MEDIA_COLLECTION = 'mediaAssets';
export const FIRESTORE_MEDIA_PREFIX = 'firestore-media://';

const memoryCache = new Map<string, string>();
const inFlightLoads = new Map<string, Promise<string>>();

export function isFirestoreMediaRef(url: string | undefined | null): boolean {
  return typeof url === 'string' && url.startsWith(FIRESTORE_MEDIA_PREFIX);
}

export function extractMediaAssetId(url: string): string {
  return url.slice(FIRESTORE_MEDIA_PREFIX.length);
}

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!isFirestoreMediaRef(url)) return url;
  const assetId = extractMediaAssetId(url);
  if (!assetId) return '';

  const cached = memoryCache.get(assetId);
  if (cached) return cached;

  const existing = inFlightLoads.get(assetId);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const snap = await getDoc(doc(db, MEDIA_COLLECTION, assetId));
      if (!snap.exists()) return '';
      const dataUrl = String(snap.data().dataUrl || '');
      if (dataUrl) {
        memoryCache.set(assetId, dataUrl);
      }
      return dataUrl;
    } catch {
      return '';
    } finally {
      inFlightLoads.delete(assetId);
    }
  })();

  inFlightLoads.set(assetId, promise);
  return promise;
}

interface CompressOptions {
  maxWidth: number;
  maxHeight: number;
  preserveTransparency?: boolean;
  quality?: number;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지 형식을 해석할 수 없습니다.'));
    img.src = src;
  });
}

async function compressImageFile(
  file: File,
  options: CompressOptions
): Promise<{ dataUrl: string; mimeType: string }> {
  // SVG logos can be stored directly if small enough
  if (file.type === 'image/svg+xml') {
    const raw = await readFileAsDataUrl(file);
    if (raw.length <= 420000) {
      return { dataUrl: raw, mimeType: 'image/svg+xml' };
    }
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const scale = Math.min(
    1,
    options.maxWidth / Math.max(img.width, 1),
    options.maxHeight / Math.max(img.height, 1)
  );
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('이미지 처리를 시작할 수 없습니다.');
  }

  const wantsTransparent =
    options.preserveTransparency &&
    (file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/svg+xml');

  if (!wantsTransparent) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Prefer WebP for transparent logos (tiny & alpha-preserving), JPEG for photos
  const candidates: { mime: string; quality: number }[] = wantsTransparent
    ? [
        { mime: 'image/webp', quality: 0.9 },
        { mime: 'image/png', quality: 0.92 },
        { mime: 'image/webp', quality: 0.72 },
      ]
    : [
        { mime: 'image/jpeg', quality: options.quality ?? 0.84 },
        { mime: 'image/jpeg', quality: 0.7 },
        { mime: 'image/jpeg', quality: 0.55 },
      ];

  for (const c of candidates) {
    const out = canvas.toDataURL(c.mime, c.quality);
    if (out.startsWith(`data:${c.mime};base64,`) && out.length <= 420000) {
      return { dataUrl: out, mimeType: c.mime };
    }
  }

  // Final downscale fallback if image was very dense
  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = Math.max(1, Math.round(targetW * 0.65));
  fallbackCanvas.height = Math.max(1, Math.round(targetH * 0.65));
  const fCtx = fallbackCanvas.getContext('2d');
  if (!fCtx) throw new Error('이미지 압축에 실패했습니다.');
  if (!wantsTransparent) {
    fCtx.fillStyle = '#FFFFFF';
    fCtx.fillRect(0, 0, fallbackCanvas.width, fallbackCanvas.height);
  }
  fCtx.drawImage(img, 0, 0, fallbackCanvas.width, fallbackCanvas.height);
  const finalMime = wantsTransparent ? 'image/webp' : 'image/jpeg';
  const finalOut = fallbackCanvas.toDataURL(finalMime, 0.72);
  if (finalOut.length > 440000) {
    throw new Error('이미지 용량이 너무 큽니다. 더 작은 이미지를 선택해 주세요.');
  }
  const matchedMime = finalOut.match(/^data:(image\/(?:png|jpeg|webp));base64,/)?.[1] || finalMime;
  return { dataUrl: finalOut, mimeType: matchedMime };
}

export async function uploadImageAsset(
  file: File,
  userUid: string,
  preset: 'logo' | 'photo' = 'photo'
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('이미지 파일(PNG, JPG, WebP, SVG)만 등록할 수 있습니다.');
  }

  const compressed = await compressImageFile(
    file,
    preset === 'logo'
      ? { maxWidth: 420, maxHeight: 200, preserveTransparency: true, quality: 0.9 }
      : { maxWidth: 1200, maxHeight: 900, preserveTransparency: false, quality: 0.84 }
  );

  const assetId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${MEDIA_COLLECTION}/${assetId}`;
  const safeName = (file.name || 'image').trim().slice(0, 160) || 'image';

  try {
    await setDoc(doc(db, MEDIA_COLLECTION, assetId), {
      dataUrl: compressed.dataUrl,
      fileName: safeName,
      mimeType: compressed.mimeType,
      sizeBytes: compressed.dataUrl.length,
      uploadedBy: userUid,
      createdAt: serverTimestamp(),
    });
    memoryCache.set(assetId, compressed.dataUrl);
    return `${FIRESTORE_MEDIA_PREFIX}${assetId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
