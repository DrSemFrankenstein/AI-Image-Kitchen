import raw from './emojis.raw.txt?raw';

export type EmojiEntry = { e: string; n: string };

function parseEmojiRaw(text: string): EmojiEntry[] {
  let body = text.trim();
  if (body.startsWith('`')) body = body.slice(1);
  if (body.endsWith('`')) body = body.slice(0, -1);

  const lines =
    body.split('\n').length > 50 ? body.split('\n') : body.split('\\n');

  return lines
    .map((line) => {
      const tab = line.indexOf('\t');
      if (tab < 0) return null;
      return { e: line.slice(0, tab), n: line.slice(tab + 1) };
    })
    .filter((x): x is EmojiEntry => Boolean(x?.e));
}

export const EMOJI_LIST = parseEmojiRaw(raw);