# Privacy Policy

**Simon AI Image Kitchen** (the app) and this repository  
**Last updated:** December 2025  
**Operator:** Simon (portfolio / open-source demo; contact via your GitHub profile or repository issues unless you publish another contact)

This policy describes how the app handles information when you use it in a browser. It is written in plain language for a **bring-your-own-key** app with **no first-party backend** operated by the developer.

## Summary

- The developer does **not** run a server that stores your API keys, prompts, or images.
- Data stays on **your device** (browser memory, `localStorage`, IndexedDB) except what **you** send directly to third-party services (Google Gemini, Unsplash, Pixabay).
- The developer does **not** sell your data. This project does not include analytics or advertising SDKs in the source code.

## What the app processes

| Data | Where it goes | How long |
| --- | --- | --- |
| Gemini, Unsplash, Pixabay API keys you type | Your browser memory only (session) | Until you close the tab or refresh; not written to `localStorage` by this app |
| Uploaded images | Your device as data URLs in memory; may appear in mix/saved UI | Session; part of uploads list while the tab is open |
| Search queries to stock APIs | From your browser to Unsplash/Pixabay | Per those services’ policies |
| Prompts and images sent to Gemini | From your browser to Google | Per [Google’s terms and privacy policy](https://policies.google.com/privacy) |
| Generated images | Shown in the app; may be stored in `localStorage` (small recent list) and IndexedDB (`simon-kitchen-creations`) on your device | Until you clear site data or uninstall the PWA |
| Settings (model name, transparency checkbox) | Browser memory for the session | Same session as keys |

## What the developer does not collect

The developer does not receive:

- Your API keys  
- Your uploads or generated images  
- Your prompts  
- Account identifiers tied to you  

If you deploy a fork yourself, **you** become responsible for any hosting, logs, or analytics you add.

## Third-party services

When you use the app, these providers may process data according to **their** policies:

- [Google Gemini API](https://ai.google.dev/gemini-api/terms)  
- [Unsplash API](https://unsplash.com/privacy)  
- [Pixabay](https://pixabay.com/service/privacy/)

You choose whether to use them and which keys to provide.

## Children

This app is not directed at children under 13 (or the minimum age in your country). Do not use it if you are not allowed to accept these terms and third-party terms.

## Changes

This file may be updated in the repository. The “Last updated” date will change when it does. Continued use after changes means you accept the updated policy for the published version you use.

## Contact

For privacy questions about **this repository**, open a GitHub issue or use the contact method you list on your profile. This is a personal portfolio project, not a registered company data controller unless you state otherwise when you publish.