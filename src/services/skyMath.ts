const RAD = Math.PI / 180;

/** Local sidereal time in degrees. */
export function siderealDegrees(when: Date, longitude: number) {
  const days = when.getTime() / 86_400_000 + 2440587.5 - 2451545;
  const gmstHours = 18.697374558 + 24.06570982441908 * days;
  return (((gmstHours * 15 + longitude) % 360) + 360) % 360;
}

/** Height above the horizon and compass bearing (clockwise from north), in degrees. */
export function altAz(raHours: number, dec: number, lst: number, latitude: number) {
  const hourAngle = (lst - raHours * 15) * RAD;
  const d = dec * RAD;
  const lat = latitude * RAD;
  const sinAlt = Math.sin(d) * Math.sin(lat) + Math.cos(d) * Math.cos(lat) * Math.cos(hourAngle);
  const az = Math.atan2(
    -Math.cos(d) * Math.sin(hourAngle),
    Math.sin(d) * Math.cos(lat) - Math.cos(d) * Math.sin(lat) * Math.cos(hourAngle),
  );
  return { alt: Math.asin(sinAlt) / RAD, az: (az / RAD + 360) % 360 };
}

/** Places a star on a round chart seen from below: zenith centre, north up, east left. */
export function project(alt: number, az: number, radius: number) {
  const r = ((90 - alt) / 90) * radius;
  return { x: -r * Math.sin(az * RAD), y: -r * Math.cos(az * RAD) };
}
