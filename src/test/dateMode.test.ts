import { describe, expect, it } from 'vitest';
import { detectEditorialMode } from '../services/dateMode';

describe('detectEditorialMode', () => {
  it('returns "birthday" on local January 7 (0-indexed month 0)', () => {
    expect(detectEditorialMode(new Date(2026, 0, 7), '')).toBe('birthday');
  });

  it('returns "regular" on February 7 (guards against off-by-one month bug)', () => {
    expect(detectEditorialMode(new Date(2026, 1, 7), '')).toBe('regular');
  });

  it('returns "regular" on any other regular date', () => {
    expect(detectEditorialMode(new Date(2026, 5, 15), '')).toBe('regular');
  });

  it('applies strict ?preview= allow-list overrides and ignores invalid values', () => {
    expect(detectEditorialMode(new Date(2026, 5, 15), '?preview=birthday')).toBe('birthday');
    expect(detectEditorialMode(new Date(2026, 0, 7), '?preview=regular')).toBe('regular');
    expect(detectEditorialMode(new Date(2026, 5, 15), '?preview=invalid')).toBe('regular');
    expect(detectEditorialMode(new Date(2026, 0, 7), '?preview=invalid')).toBe('birthday');
  });
});
