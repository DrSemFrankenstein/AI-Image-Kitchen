import { loadImage } from './image';

export const EXPORT_SIZES = [0, 16, 32, 48, 64, 128, 180, 192, 256, 512, 1024] as const;

function asBlob(data: string): Blob {
  const [meta, b64] = data.split(',');
  const mime = meta.match(/^data:([^;]+)/)?.[1] || 'image/png';
  const bytes = atob(b64);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = bytes.charCodeAt(i);
  return new Blob([out], { type: mime });
}

export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function floodRemoveNearWhite(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const seen = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  const tolerance = 42;
  let head = 0;
  let tail = 0;
  const eligible = (i: number) => {
    const k = i * 4;
    return (
      d[k + 3] > 0 &&
      d[k] > 215 &&
      d[k + 1] > 215 &&
      d[k + 2] > 215 &&
      Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2]) <
        tolerance
    );
  };
  const push = (i: number) => {
    if (i < 0 || i >= w * h || seen[i] || !eligible(i)) return;
    seen[i] = 1;
    queue[tail++] = i;
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (head < tail) {
    const i = queue[head++];
    const x = i % w;
    d[i * 4 + 3] = 0;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < w * (h - 1)) push(i + w);
  }
  ctx.putImageData(img, 0, 0);
}

async function pngCanvas(
  src: string,
  size: number,
  removeBg: boolean,
): Promise<HTMLCanvasElement> {
  const im = await loadImage(src);
  const w = size || im.naturalWidth;
  const h = size || im.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const scale = Math.min(w / im.width, h / im.height);
  const iw = im.width * scale;
  const ih = im.height * scale;
  ctx.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih);

  if (removeBg) floodRemoveNearWhite(ctx, w, h);
  return canvas;
}

/** Flat white edges → PNG with alpha (for Gemini outputs when transparency is requested). */
export async function dataUrlWithoutNearWhiteBg(src: string): Promise<string> {
  const canvas = await pngCanvas(src, 0, true);
  return canvas.toDataURL('image/png');
}

function canvasBlob(
  canvas: HTMLCanvasElement,
  type = 'image/png',
  quality = 0.94,
): Promise<Blob | null> {
  return new Promise((ok) => canvas.toBlob(ok, type, quality));
}

export async function exportFile(
  src: string,
  format: string,
  size: number,
  removeBg: boolean,
): Promise<void> {
  const base = `simon-ai-image-kitchen-${size || 'original'}`;
  if (format === 'original') {
    const blob = asBlob(src);
    const ext = blob.type.includes('jpeg')
      ? 'jpg'
      : blob.type.includes('webp')
        ? 'webp'
        : 'png';
    saveBlob(blob, `${base}.${ext}`);
    return;
  }
  const canvas = await pngCanvas(src, size, removeBg);
  if (format === 'svg') {
    const data = canvas.toDataURL('image/png');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image width="100%" height="100%" href="${data}"/></svg>`;
    saveBlob(new Blob([svg], { type: 'image/svg+xml' }), `${base}.svg`);
    return;
  }
  const blob = await canvasBlob(
    canvas,
    format === 'webp' ? 'image/webp' : 'image/png',
  );
  if (!blob) throw new Error('Browser could not export this format');
  saveBlob(blob, `${base}.${format === 'webp' ? 'webp' : 'png'}`);
}