// src/utils/imageUtils.ts

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  fileName?: string;
}

export const COMPRESSION_DEFAULTS = {
  AVATAR: { maxWidth: 800, maxHeight: 800, quality: 0.8 },
  RECIBO: { maxWidth: 1200, maxHeight: 1600, quality: 0.8 },
  DOCUMENTO: { maxWidth: 1200, maxHeight: 1600, quality: 0.8 },
};

/**
 * Redimensiona e comprime uma imagem no navegador via HTML Canvas.
 */
export const comprimirImagem = async (
  file: File | Blob,
  options: ImageCompressionOptions = {}
): Promise<File> => {
  const maxWidth = options.maxWidth ?? 800;
  const maxHeight = options.maxHeight ?? 800;
  const quality = options.quality ?? 0.8;
  const originalName = file instanceof File ? file.name : (options.fileName || 'imagem.jpg');

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height *= maxWidth / width));
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width *= maxHeight / height));
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível obter contexto 2D do Canvas.'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const baseName = originalName.replace(/\.[^/.]+$/, '');
              const newFile = new File([blob], `${baseName}.jpg`, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(newFile);
            } else {
              reject(new Error('Falha ao comprimir imagem.'));
            }
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = () => reject(new Error('Falha ao processar dimensões da imagem.'));
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
  });
};

/* =========================================================================
   dHash Perceptual para Deduplicação e Comparativo de Fotos (WhatsApp / Supabase)
   ========================================================================= */

export type PhotoDiffStatus = 'new' | 'checking' | 'identical' | 'different' | 'unknown' | 'not_checked';

export interface PhotoHashComparison {
  status: PhotoDiffStatus;
  similarity?: number;
}

const HASH_WIDTH = 9;
const HASH_HEIGHT = 8;
const IDENTICAL_MAX_DISTANCE = 5; // >= ~92% de similaridade estrutural

const blobHashCache = new Map<string, string | null>();

async function loadBitmapFromBlob(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(blob);
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Calcula um dHash perceptual de 64 bits (string binária de 64 caracteres) a partir de um Blob.
 * Resistente a redimensionamento e recompressão JPEG.
 */
export async function calcularDHashBlob(blob: Blob): Promise<string | null> {
  try {
    const source = await loadBitmapFromBlob(blob);
    const canvas = document.createElement('canvas');
    canvas.width = HASH_WIDTH;
    canvas.height = HASH_HEIGHT;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(source, 0, 0, HASH_WIDTH, HASH_HEIGHT);
    if ('close' in source && typeof (source as ImageBitmap).close === 'function') {
      (source as ImageBitmap).close();
    }

    const { data } = ctx.getImageData(0, 0, HASH_WIDTH, HASH_HEIGHT);
    const luma = new Float32Array(HASH_WIDTH * HASH_HEIGHT);

    for (let i = 0; i < HASH_WIDTH * HASH_HEIGHT; i++) {
      const idx = i * 4;
      const alpha = data[idx + 3] / 255;
      const r = data[idx] * alpha;
      const g = data[idx + 1] * alpha;
      const b = data[idx + 2] * alpha;
      luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }

    let bits = '';
    for (let y = 0; y < HASH_HEIGHT; y++) {
      const rowOffset = y * HASH_WIDTH;
      for (let x = 0; x < HASH_WIDTH - 1; x++) {
        bits += luma[rowOffset + x] > luma[rowOffset + x + 1] ? '1' : '0';
      }
    }

    return bits;
  } catch {
    return null;
  }
}

/**
 * Calcula um dHash a partir de uma URL de imagem (com cache em memória).
 */
export async function calcularDHashPorUrl(
  url: string,
  customFetcher?: () => Promise<Blob | null>
): Promise<string | null> {
  if (!url) return null;
  if (blobHashCache.has(url)) {
    return blobHashCache.get(url) ?? null;
  }

  try {
    let blob: Blob | null = null;
    if (customFetcher) {
      blob = await customFetcher();
    } else {
      const res = await fetch(url, { referrerPolicy: 'no-referrer' });
      if (res.ok) {
        const fetched = await res.blob();
        if (fetched && fetched.size > 0) blob = fetched;
      }
    }

    if (!blob) {
      blobHashCache.set(url, null);
      return null;
    }

    const hash = await calcularDHashBlob(blob);
    blobHashCache.set(url, hash);
    return hash;
  } catch {
    blobHashCache.set(url, null);
    return null;
  }
}

/**
 * Compara dois dHashes e retorna status ('identical' | 'different') e similaridade percentual.
 */
export function compararDHashes(hashA: string | null, hashB: string | null): PhotoHashComparison {
  if (!hashA || !hashB || hashA.length !== 64 || hashB.length !== 64) {
    return { status: 'unknown' };
  }

  let distance = 0;
  for (let i = 0; i < 64; i++) {
    if (hashA[i] !== hashB[i]) distance++;
  }

  const similarity = Math.round(((64 - distance) / 64) * 100);
  return {
    status: distance <= IDENTICAL_MAX_DISTANCE ? 'identical' : 'different',
    similarity,
  };
}
