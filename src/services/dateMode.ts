export type EditorialMode = 'regular' | 'birthday';

/**
 * Determines whether the portfolio renders in Regular Mode or 01/07 Birthday Mode.
 * Uses a strict allow-list for `?preview=` query overrides and 0-indexed January (`0`).
 */
export function detectEditorialMode(
  now: Date = new Date(),
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): EditorialMode {
  const params = new URLSearchParams(search);
  const preview = params.get('preview');

  if (preview === 'birthday' || preview === 'regular') {
    return preview;
  }

  return now.getMonth() === 0 && now.getDate() === 7 ? 'birthday' : 'regular';
}
