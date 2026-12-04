# Security notes

This app runs entirely in the browser. There is no first-party backend. That keeps hosting simple, but it also means **any API key you type is visible to you and to anyone with access to your unlocked browser session**.

## What we do today

| Topic | Behavior |
| --- | --- |
| Gemini key | Sent only to `generativelanguage.googleapis.com` in request headers from your session |
| Unsplash / Pixabay keys | Used from the browser for search; Pixabay may include the key in query strings per their API |
| Key storage | Keys live in React state for the tab, not in `localStorage` |
| Saved work | Small preview list in `localStorage`; larger blobs in IndexedDB on your device |
| Remote images for Gemini | Fetches limited to known Unsplash and Pixabay CDN hostnames, plus `data:` uploads |
| Fetch metadata | `referrerPolicy: no-referrer` on stock and Gemini requests where set in code |

## Risks to accept or mitigate

1. **BYOK in the client** – Anyone who can use your open devtools can see keys. Use separate keys for demos, set quotas, and restrict keys in each provider’s console when possible.  
2. **No CSP by default** – The built `dist/` bundle does not ship a Content-Security-Policy. When you deploy, configure CSP (and ideally `Permissions-Policy`) on your CDN or host to reduce XSS impact.  
3. **Third-party URLs** – Stock APIs return image URLs; the app allowlists hosts before sending bytes to Gemini. Uploads are user-controlled; only use files you trust.  
4. **Local data** – Cleared when the user clears site data. Do not treat the app as secure storage for secrets or confidential images.

## Deployment checklist

- [ ] Use HTTPS only  
- [ ] Add a strict CSP for your origin (scripts, `connect-src` for Gemini and stock APIs only)  
- [ ] Rotate API keys if a demo key was exposed  
- [ ] Prefer read-only or rate-limited keys for public demos  
- [ ] Tell users not to paste production keys on shared machines

## Legal and privacy

See [PRIVACY.md](./PRIVACY.md) and [DISCLAIMER.md](./DISCLAIMER.md).

## Reporting

If you find a security issue in this repo, open a private GitHub security advisory or contact the maintainer directly. Do not post live API keys in public issues.