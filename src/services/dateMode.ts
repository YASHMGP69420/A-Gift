export type EditorialMode = 'regular' | 'birthday';

export const PREVIEW_STORAGE_KEY = 'sip_editorial_preview_mode';

function isEditorialMode(value: unknown): value is EditorialMode {
  return value === 'birthday' || value === 'regular';
}

export function getUrlPreviewMode(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): EditorialMode | null {
  const params = new URLSearchParams(search);
  const preview = params.get('preview');
  return isEditorialMode(preview) ? preview : null;
}

export function readStoredPreviewMode(): EditorialMode | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(PREVIEW_STORAGE_KEY);
    return isEditorialMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function writeStoredPreviewMode(mode: EditorialMode): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(PREVIEW_STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredPreviewMode(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Returns milliseconds from `now` until 50ms past the next local midnight.
 */
export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    50,
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}

/**
 * Determines whether the portfolio renders in Regular Mode or 01/07 Birthday Mode.
 * Priority: explicit `?preview=` query param -> optional `storedPreview` -> local Jan 7 (`0`).
 */
export function detectEditorialMode(
  now: Date = new Date(),
  search: string = typeof window !== 'undefined' ? window.location.search : '',
  storedPreview?: EditorialMode | null,
): EditorialMode {
  const urlPreview = getUrlPreviewMode(search);
  if (urlPreview) {
    return urlPreview;
  }

  if (isEditorialMode(storedPreview)) {
    return storedPreview;
  }

  return now.getMonth() === 0 && now.getDate() === 7 ? 'birthday' : 'regular';
}
