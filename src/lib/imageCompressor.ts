import { extractDngPreviewBlob } from './dngPreview';

export interface CompressedPortraitResult {
  dataUrl: string;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
}

const MAX_DATA_URL_LENGTH = 86000; // Safely below Firestore's 90,000-char limit
const STANDARD_MAX_BYTES = 25 * 1024 * 1024;
const DNG_MAX_BYTES = 80 * 1024 * 1024;

type ImageKind = 'standard' | 'heic' | 'dng' | 'avif' | 'unsupported';

const STANDARD_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const HEIC_EXTENSIONS = new Set(['heic', 'heif', 'hif']);

function getExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

async function detectIsobmffBrand(file: File): Promise<'heic' | 'avif' | null> {
  if (file.size < 16) return null;
  try {
    const header = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    const boxType = String.fromCharCode(header[4], header[5], header[6], header[7]);
    if (boxType !== 'ftyp') return null;
    const brands = String.fromCharCode(...header.slice(8, Math.min(header.length, 32))).toLowerCase();
    if (brands.includes('avif') || brands.includes('avis')) return 'avif';
    if (
      brands.includes('heic') ||
      brands.includes('heix') ||
      brands.includes('hevc') ||
      brands.includes('hevx') ||
      brands.includes('mif1') ||
      brands.includes('msf1')
    ) {
      return 'heic';
    }
  } catch {
    // Ignore header probe failure
  }
  return null;
}

async function classifyImageFile(file: File): Promise<ImageKind> {
  const ext = getExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  if (ext === 'dng' || mime === 'image/x-adobe-dng' || mime === 'image/dng') {
    return 'dng';
  }
  if (
    HEIC_EXTENSIONS.has(ext) ||
    mime === 'image/heic' ||
    mime === 'image/heif' ||
    mime === 'image/heic-sequence' ||
    mime === 'image/heif-sequence'
  ) {
    return 'heic';
  }
  if (ext === 'avif' || mime === 'image/avif') {
    return 'avif';
  }
  if (STANDARD_EXTENSIONS.has(ext) || (mime.startsWith('image/') && mime !== 'image/svg+xml')) {
    return 'standard';
  }

  // Fallback for mobile gallery pickers that strip filename extensions or MIME types
  const brand = await detectIsobmffBrand(file);
  if (brand) return brand;

  return 'unsupported';
}

function loadImageElement(source: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode image natively.'));
    };
    img.src = objectUrl;
  });
}

async function decodeToImageElement(file: File, kind: ImageKind): Promise<HTMLImageElement> {
  if (kind === 'dng') {
    const previewBlob = await extractDngPreviewBlob(file);
    if (previewBlob) {
      try {
        return await loadImageElement(previewBlob);
      } catch {
        // Fall through to native attempt
      }
    }
    try {
      return await loadImageElement(file);
    } catch {
      throw new Error(
        'Could not find a readable JPEG preview inside this DNG file. Please export it as JPG or PNG and upload again.'
      );
    }
  }

  if (kind === 'heic') {
    // Fast path: Safari (iOS/macOS) decodes HEIC/HEIF natively with 0 extra bytes
    try {
      return await loadImageElement(file);
    } catch {
      // Lazy-load client-side HEIC decoder only for browsers lacking native HEIC support
      try {
        const { heicTo } = await import('heic-to');
        const jpegBlob = await heicTo({
          blob: file,
          type: 'image/jpeg',
          quality: 0.9,
        });
        return await loadImageElement(jpegBlob);
      } catch {
        throw new Error(
          'Could not decode this HEIC/HEIF photo in your browser. Please try saving or exporting it as JPG or PNG.'
        );
      }
    }
  }

  try {
    return await loadImageElement(file);
  } catch {
    if (kind === 'avif') {
      throw new Error(
        'This browser version cannot decode AVIF images natively. Please try uploading a JPG or PNG photo.'
      );
    }
    throw new Error('Could not read the selected image file. Please try another JPG, PNG, or WebP photo.');
  }
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.floor((base64.length * 3) / 4);
}

export async function compressPortraitFile(file: File): Promise<CompressedPortraitResult> {
  const kind = await classifyImageFile(file);
  if (kind === 'unsupported') {
    throw new Error('Please choose a valid photo (JPG, PNG, WebP, AVIF, HEIC/HEIF, or DNG).');
  }

  const maxBytes = kind === 'dng' ? DNG_MAX_BYTES : STANDARD_MAX_BYTES;
  if (file.size > maxBytes) {
    throw new Error(
      kind === 'dng'
        ? 'DNG file is larger than 80 MB. Please select a smaller file.'
        : 'Image is larger than 25 MB. Please select a smaller photo.'
    );
  }

  const img = await decodeToImageElement(file, kind);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('Selected image has invalid dimensions.');
  }

  // Center-crop to 3:4 portrait aspect ratio for clean profile card framing
  const targetRatio = 3 / 4;
  const srcRatio = srcWidth / srcHeight;

  let cropX = 0;
  let cropY = 0;
  let cropW = srcWidth;
  let cropH = srcHeight;

  if (srcRatio > targetRatio) {
    cropW = Math.round(srcHeight * targetRatio);
    cropX = Math.round((srcWidth - cropW) / 2);
  } else if (srcRatio < targetRatio) {
    cropH = Math.round(srcWidth / targetRatio);
    // Bias slightly upward on tall portraits to keep faces well framed
    cropY = Math.round((srcHeight - cropH) * 0.25);
  }

  const dimensionSteps: [number, number][] = [
    [420, 560],
    [360, 480],
    [300, 400],
  ];
  const qualitySteps = [0.82, 0.72, 0.62, 0.5];

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image compression.');
  }

  for (const [targetW, targetH] of dimensionSteps) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);

    // Prefer WebP; fallback to JPEG if the browser doesn't encode WebP
    const testWebp = canvas.toDataURL('image/webp', 0.8);
    const mimeType = testWebp.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';

    for (const quality of qualitySteps) {
      const candidate = canvas.toDataURL(mimeType, quality);
      if (candidate.length <= MAX_DATA_URL_LENGTH) {
        return {
          dataUrl: candidate,
          width: targetW,
          height: targetH,
          originalBytes: file.size,
          compressedBytes: estimateBase64Bytes(candidate),
        };
      }
    }
  }

  throw new Error('Could not compress photo enough. Please try a simpler or smaller portrait.');
}

export function formatKilobytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
