# Simon AI Image Kitchen

A small portfolio project that helps you sketch **app icons, logos, and stickers** without opening a full design suite. Pick two photos or emojis, add a short text idea, choose a style, and let **Google Gemini** merge them into something you can export for mockups and side projects.

This is **not** a commercial product. It is a hands-on demo I built to show how a modern front end can combine **open APIs**, **bring-your-own-key AI**, and a **progressive web app** in one place, with no paid backend.

## Try the live example

**Open the app (GitHub Pages):** [https://drsemfrankenstein.github.io/AI-Image-Kitchen/](https://drsemfrankenstein.github.io/AI-Image-Kitchen/)

After you rename the repository to `simon-ai-image-kitchen`, the same app will be at `https://drsemfrankenstein.github.io/simon-ai-image-kitchen/` (the deploy workflow uses the repo name automatically).

**Seeing “There isn't a GitHub Pages site here”?** Enable Pages once: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**, then open the **Actions** tab and rerun **Deploy GitHub Pages** (or push to `main`).

1. Accept the Privacy Policy and Disclaimer on first visit.  
2. Open **Settings** and paste your [Gemini API key](https://aistudio.google.com/apikey) (required for generation). Unsplash and Pixabay keys are optional; **Wikimedia Commons** works without keys.  
3. Pick two images from **Browse** or **Quick pick**, choose a **Style**, then **Generate**.  
4. In Chrome or Edge, use **Install** in the address bar to add the PWA to your device.

The hosted build is static GitHub Pages only. Keys stay in your browser session; nothing is stored on a project server.

Repo: [github.com/DrSemFrankenstein/simon-ai-image-kitchen](https://github.com/DrSemFrankenstein/simon-ai-image-kitchen) (if the URL still shows `AI-Image-Kitchen`, rename the repository in GitHub Settings; see [GITHUB_PUBLISH.md](./GITHUB_PUBLISH.md)).

<p align="center">
  <img src="docs/screenshots/mix-quick-pick.png" alt="Mix screen with two image slots, style picker, and quick pick grid" width="320" />
</p>

## Screenshots

| Browse (Unsplash) | BYOK settings | Saved |
| --- | --- | --- |
| ![Browse grid with Nature search](docs/screenshots/browse-unsplash.png) | ![Settings modal for API keys](docs/screenshots/settings-byok.png) | ![Saved results grid](docs/screenshots/saved-results.png) |

| Export | Sample output |
| --- | --- |
| ![Download dialog with PNG options](docs/screenshots/export-download.png) | ![Example generated logo-style cat icon](docs/screenshots/sample-output-cat.png) |

Stock photos in the UI come from Unsplash (Nature search in these shots). The cat icon is an example **Gemini** output from mixed sources, exported as PNG.

## What it is good for

- Quick **logo and icon** ideas for apps, landing pages, and prototypes  
- Mixing **your uploads** with **stock photos** or **Unicode emoji** rendered locally  
- Saving a few results on your device and exporting PNG for Figma or social previews  
- Learning how **Gemini image generation**, **Unsplash**, and **Pixabay** fit together in the browser

## How it works (plain language)

You add your own API keys in Settings. They stay in **memory for this tab** only. Nothing is sent to a server I host.

1. **Browse** or upload sources, then tap images to fill the two mix slots.  
2. Optionally switch to **text mode** or pick a **style** (Sticker, Logo, Icon, and others).  
3. Hit **Generate**. The app calls **Gemini** from your browser and shows the result.  
4. **Save** or **export** when you like an output.

Emoji thumbnails are drawn on a **canvas** from open Unicode data, similar in spirit to mashup UIs like Emoji Kitchen, but **without** using Google’s Emoji Kitchen artwork.

## Open source and AI

- **This repo** is MIT licensed. You can fork it, study it, or adapt it for your own portfolio.  
- **Gemini** is Google’s service; you need your own key and must follow [Google’s API terms](https://ai.google.dev/gemini-api/terms).  
- **Unsplash** and **Pixabay** are separate services with their own keys and licenses (see below).  
- Generated images depend on your prompts, sources, and model behavior. **Review outputs** before using them in production branding.

## Third-party images (Unsplash and Pixabay)

When you use stock search in the app:

**Unsplash**

- Use the [Unsplash License](https://unsplash.com/license). Photos are free for many uses, but you **must not** sell unaltered Unsplash photos as stock or wallpaper products.  
- **Credit the photographer** when you share work publicly (for example: Photo by Name on Unsplash, with a link to Unsplash).  
- The app uses the official API, hotlinks via Unsplash CDN URLs, and triggers the **download** endpoint when you pick a photo, as Unsplash asks for API apps.

**Pixabay**

- Use the [Pixabay License](https://pixabay.com/service/license/). Content is free for many uses; do not redistribute **unchanged** Pixabay files as a competing stock library.  
- Mention Pixabay or the artist when reasonable for your use case.  
- **AI-generated remixes** in this app are your creative output; still read Pixabay’s rules if your publish case is sensitive (people, trademarks, etc.).

Your **Unsplash** and **Pixabay** keys are used from the browser. Treat them like any client-side secret: restrict keys in each provider’s dashboard if they offer domain or rate limits.

## Security (short)

- API keys are **never written to localStorage**; only recent result previews and saved creations may be stored locally on your device.  
- Stock fetches use **no-referrer** where supported; remote images sent to Gemini are limited to **allowed stock hostnames** plus uploads.  
- For deployment, add a **Content-Security-Policy** on your static host. See [SECURITY.md](./SECURITY.md) for a fuller checklist.

## Run locally

```bash
npm install
npm run dev
```

Open **Settings** and add a [Gemini API key](https://aistudio.google.com/apikey). Unsplash and Pixabay keys are optional for Browse.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Preview the build |

Deploy `dist/` to any static host (GitHub Pages, Cloudflare Pages, Vercel). This project uses GitHub Actions ([deploy-pages.yml](./.github/workflows/deploy-pages.yml)) with `VITE_BASE_PATH=/<repository-name>/` for the live example above.

## Before you publish (checklist)

1. Run `npm run build` and deploy only `dist/` (do not commit `dist/` or `node_modules/`).
2. Publish from this folder (repo root). Default publish name comes from the **parent folder name**; use `simon-ai-image-kitchen` on GitHub even if the local folder is still `AI Image Kitchen`.
3. Never commit API keys. Keys are session-only in the app; add `.env` locally if you use one, it is gitignored.
4. Restrict Gemini, Unsplash, and Pixabay keys in each provider console for your demo domain.
5. Add a Content-Security-Policy on the host if you can ([SECURITY.md](./SECURITY.md)).
6. Confirm screenshot files exist under `docs/screenshots/` if you change the README gallery.
7. Copy `PRIVACY.md` and `DISCLAIMER.md` into `public/` when you update legal text (also bump `LEGAL_VERSION` in `src/lib/legal.ts`).

## Legal

- [Privacy Policy](./PRIVACY.md) - what stays on your device vs third-party APIs  
- [Disclaimer](./DISCLAIMER.md) - no warranty; you are responsible for keys, inputs, and AI outputs  

## License

MIT for this project’s code. You are responsible for complying with Gemini, Unsplash, Pixabay, and any other services you connect. The MIT license limits liability for the source code; see [DISCLAIMER.md](./DISCLAIMER.md) for use of the app and generated content.