/** Bump when PRIVACY.md or DISCLAIMER.md changes materially to re-prompt users. */
export const LEGAL_VERSION = '1';

const STORAGE_KEY = 'simon-kitchen-legal-v';

export function hasAcceptedLegal(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === LEGAL_VERSION;
  } catch {
    return false;
  }
}

export function acceptLegal(): void {
  try {
    localStorage.setItem(STORAGE_KEY, LEGAL_VERSION);
  } catch {
    /* ignore quota / private mode */
  }
}

export function legalDocUrl(file: 'PRIVACY.md' | 'DISCLAIMER.md'): string {
  const basePath = import.meta.env.BASE_URL || '/';
  const path = `${basePath.endsWith('/') ? basePath : `${basePath}/`}${file}`;
  return new URL(path, window.location.origin).href;
}