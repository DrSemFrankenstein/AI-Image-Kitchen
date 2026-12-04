import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = join(root, 'public', 'favicon.svg');

async function main() {
  await sharp(svg).resize(192, 192).png().toFile(join(root, 'public', 'pwa-192.png'));
  await sharp(svg).resize(512, 512).png().toFile(join(root, 'public', 'pwa-512.png'));
  console.log('Wrote public/pwa-192.png and public/pwa-512.png');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});