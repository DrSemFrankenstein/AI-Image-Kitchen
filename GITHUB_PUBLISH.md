# GitHub: rename repo, Pages, and PWA

## 1. Rename repository (optional; URLs below work with current name)

The repo is still [AI-Image-Kitchen](https://github.com/DrSemFrankenstein/AI-Image-Kitchen). Rename it to match the app and Pages base path:

1. Open https://github.com/DrSemFrankenstein/AI-Image-Kitchen/settings
2. Under **Repository name**, change to: `simon-ai-image-kitchen`
3. Click **Rename**

Then update your local remote:

```bash
git remote set-url origin https://github.com/DrSemFrankenstein/simon-ai-image-kitchen.git
```

New repo URL: https://github.com/DrSemFrankenstein/simon-ai-image-kitchen

## 2. GitHub Pages (automatic)

Pushing to `main` runs [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml).

**Enable Pages once** (do this before the site can go live; rename is not required):

1. Repo **Settings** → **Pages**
2. **Build and deployment** → Source: **GitHub Actions**
3. **Actions** → **Deploy GitHub Pages** → **Re-run all jobs** (or push to `main`)

If **build** succeeds but **deploy** fails on `deploy-pages`, Pages source is almost always still set to “Deploy from a branch” instead of **GitHub Actions**.

Live site (repo name = URL path):

| Repository name | Live URL |
| --- | --- |
| `AI-Image-Kitchen` (current) | https://drsemfrankenstein.github.io/AI-Image-Kitchen/ |
| `simon-ai-image-kitchen` (after rename) | https://drsemfrankenstein.github.io/simon-ai-image-kitchen/ |

The workflow sets `VITE_BASE_PATH` from the repository name on each deploy.

## 3. PWA Install button

Open the **Pages URL** in Chrome or Edge (HTTPS). You should see **Install** in the address bar when:

- Web app manifest is valid (192 + 512 PNG icons)
- Service worker is registered (vite-plugin-pwa)

Install does not appear on the raw `github.com/.../blob/` code view or on `localhost` until criteria are met; use the Pages URL.

## 4. Local build for Pages path

```bash
$env:VITE_BASE_PATH="/simon-ai-image-kitchen/"
npm run build:pages
npm run preview
```

Open the preview URL and test Install.