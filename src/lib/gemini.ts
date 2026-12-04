import type { ImageItem, KitchenMode, StylePreset } from '../types';
import { readFileAsDataUrl } from './image';

type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

function dataUrlToPart(url: string): GeminiPart {
  const m = url.match(/^data:([^;]+);base64,(.*)$/s);
  if (!m) throw new Error('Invalid image data');
  return { inline_data: { mime_type: m[1], data: m[2] } };
}

const ALLOWED_IMAGE_HOSTS = [
  'images.unsplash.com',
  'plus.unsplash.com',
  'cdn.pixabay.com',
  'pixabay.com',
  'upload.wikimedia.org',
];

function isAllowedRemoteImageUrl(src: string): boolean {
  try {
    const host = new URL(src).hostname;
    return ALLOWED_IMAGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

async function remoteToPart(it: ImageItem): Promise<GeminiPart> {
  if (it.src.startsWith('data:')) return dataUrlToPart(it.src);
  if (!isAllowedRemoteImageUrl(it.src)) {
    throw new Error('Only Wikimedia, Unsplash, Pixabay, or uploaded images are allowed.');
  }
  const res = await fetch(it.src, { referrerPolicy: 'no-referrer' });
  if (!res.ok) {
    throw new Error(
      'Could not fetch source photo. Try downloading and uploading it instead.',
    );
  }
  const blob = await res.blob();
  if (!blob.type.startsWith('image/')) {
    throw new Error('Photo provider returned non-image data');
  }
  if (blob.size > 15 * 1024 * 1024) throw new Error('Image exceeds 15 MB');
  const dataUrl = await readFileAsDataUrl(blob);
  return dataUrlToPart(dataUrl);
}

const STYLE_HINTS: Partial<Record<StylePreset, string>> = {
  Sticker:
    'A single polished die-cut sticker with a bold, clean silhouette, playful expression, crisp edges and a tasteful white sticker border.',
  Patch:
    'A cohesive embroidered fabric patch design with visible threads and a stitched border.',
  Logo: 'A clean, memorable unified logo with simple graphic shapes.',
  Icon: 'A cohesive recognizable app icon with one focal subject.',
  Comic:
    'A lively original comic illustration with expressive ink lines.',
  '3D':
    'A coherent 3D character or object sculpted as one piece, with unified materials and lighting.',
  'Pixel Art':
    'A charming original pixel-art creation with a readable silhouette.',
};

export function buildPrompt(opts: {
  mode: KitchenMode;
  style: StylePreset;
  customStyle: string;
  textPrompt: string;
  extraPrompt: string;
  transparent: boolean;
}): string {
  const output =
    opts.style === 'Custom'
      ? opts.customStyle.trim() || 'creative artwork'
      : opts.style;
  const base = STYLE_HINTS[opts.style] ?? output;
  const extra = opts.extraPrompt.trim();
  const bg = opts.transparent
    ? 'Isolate the subject on a flat solid pure white (#FFFFFF) background only. No scenery, gradients, textures, or cast shadows on the backdrop. Leave clear edge separation so the background can be removed later.'
    : 'Use a clean, unobtrusive background suitable for the chosen style.';

  if (opts.mode !== 'combine') {
    return `Create an original image from this description: ${opts.textPrompt.trim()}. Style: ${base}. ${extra} ${bg}`;
  }

  return `You are an imaginative character and product designer creating an original visual fusion inspired by two reference images.

TASK: Invent and DRAW ONE NEW SUBJECT that conceptually and visually combines the defining qualities of BOTH references. The images are inspiration, not layers or assets to paste. Identify the primary subject, distinctive shapes, personality, materials and visual motifs in each image; reinterpret them into a fresh, cohesive design. If the references depict animals, design a believable fantasy hybrid with integrated anatomy, unified head and body proportions, and thoughtfully blended facial features, limbs, ears, patterns or other distinguishing traits. If they depict objects, places or abstract concepts, invent a coherent new object or scene that embodies both ideas.

NON-NEGOTIABLE: Generate a completely new illustration from scratch. Do NOT copy-paste, overlay, superimpose, photobash, mask, double-expose, collage, put one head on another body, or leave recognizable photographic fragments. Avoid two separate subjects and avoid split compositions. Every element must feel intentionally designed as one whole. Aim for a surprising, charming Emoji-Kitchen-like fusion rather than literal photo compositing.

STYLE: ${base}
COMPOSITION: One clear focal subject, harmonious silhouette, consistent perspective, lighting, materials, and rendering style. ${bg}
ADDITIONAL USER DIRECTION: ${extra || 'None'}.
Return the newly designed image, not an explanation.`;
}

export async function generateWithGemini(opts: {
  apiKey: string;
  model: string;
  mode: KitchenMode;
  selected: [ImageItem | null, ImageItem | null];
  prompt: string;
  signal?: AbortSignal;
}): Promise<string> {
  const parts: GeminiPart[] = [{ text: opts.prompt }];
  if (opts.mode === 'combine') {
    for (const it of opts.selected) {
      if (it) parts.push(await remoteToPart(it));
    }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(opts.model)}:generateContent`,
    {
      method: 'POST',
      referrerPolicy: 'no-referrer',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': opts.apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
      }),
      signal: opts.signal,
    },
  );

  const json = (await res.json()) as {
    error?: { message?: string };
    candidates?: Array<{
      finishReason?: string;
      content?: {
        parts?: Array<{
          text?: string;
          inlineData?: { data?: string; mimeType?: string };
          inline_data?: { data?: string; mime_type?: string };
        }>;
      };
    }>;
  };

  if (!res.ok) {
    throw new Error(json.error?.message ?? `Gemini HTTP ${res.status}`);
  }

  const candidate = json.candidates?.[0];
  const imagePart = candidate?.content?.parts?.find(
    (p) => p.inlineData?.data || p.inline_data?.data,
  );
  const img = imagePart?.inlineData ?? imagePart?.inline_data;
  if (!img?.data) {
    const detail =
      candidate?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join(' ') ||
      candidate?.finishReason ||
      'No image was returned';
    throw new Error(`Gemini did not return an image: ${detail}`);
  }
  let mime = 'image/png';
  if ('mimeType' in img && img.mimeType) mime = img.mimeType;
  else if ('mime_type' in img && img.mime_type) mime = img.mime_type;
  return `data:${mime};base64,${img.data}`;
}