import { describe, expect, it } from 'vitest';
import { altAz, project, siderealDegrees } from '../services/skyMath';

describe('skyMath', () => {
  it('matches sidereal time at the J2000 epoch', () => {
    expect(siderealDegrees(new Date('2000-01-01T12:00:00Z'), 0)).toBeCloseTo(280.46, 1);
  });

  it('keeps Polaris due north at about the viewer latitude', () => {
    const { alt, az } = altAz(2.5303, 89.264, 123, 20.3);
    expect(Math.abs(alt - 20.3)).toBeLessThan(1);
    expect(Math.min(az, 360 - az)).toBeLessThan(2);
  });

  it('puts the zenith in the centre and east on the left', () => {
    const zenith = project(90, 0, 100);
    expect(Math.hypot(zenith.x, zenith.y)).toBeCloseTo(0);
    expect(project(0, 90, 100).x).toBeCloseTo(-100);
  });
});
