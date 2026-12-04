# Publish to GitHub as Simon AI Image Kitchen

Cursor / VS Code suggests **`AI-Image-Kitchen`** because the workspace folder on disk is named `AI Image Kitchen`. The app and `package.json` are already **`simon-ai-image-kitchen`**.

## Option A (quick)

1. **Initialize Repository** in Source Control (repo root = this folder).
2. Click **Publish to GitHub**.
3. In the text field at the top, **replace** `AI Image Kitchen` with:

   `simon-ai-image-kitchen`

4. Choose public or private. The repo will be `DrSemFrankenstein/simon-ai-image-kitchen`.

## Option B (folder name matches GitHub)

1. Close Cursor completely (stops `node_modules` locks).
2. In File Explorer, rename:

   `C:\Projects\POCs\Demo4\AI Image Kitchen`

   to

   `C:\Projects\POCs\Demo4\simon-ai-image-kitchen`

3. Delete the leftover `simon-ai-image-kitchen\image-kitchen-pwa` folder if it only contains an old `node_modules`.
4. Open **`simon-ai-image-kitchen`** in Cursor.
5. Run `npm install` here if needed, then publish (suggested name should match).

## GitHub Pages

If the repo is `simon-ai-image-kitchen`, set in `vite.config.ts`:

```ts
base: '/simon-ai-image-kitchen/',
```