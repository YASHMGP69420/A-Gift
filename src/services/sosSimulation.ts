/**
 * Browser replay of SafeHer's SOS flow. Distance and ETA use the same formulas as the
 * app's server; people and places are made up, and nothing is sent anywhere.
 */
export interface Point {
  lat: number;
  lng: number;
}

export type AlertStatus =
  | 'active'
  | 'dispatched'
  | 'en_route'
  | 'arrived'
  | 'assisting'
  | 'resolved';

export const STATUSES: AlertStatus[] = [
  'active',
  'dispatched',
  'en_route',
  'arrived',
  'assisting',
  'resolved',
];

export const SENDER: Point = { lat: 26.9, lng: 75.8 };

export const VOLUNTEERS = [
  { id: 'a', name: 'Volunteer A', lat: 26.911, lng: 75.787 },
  { id: 'b', name: 'Volunteer B', lat: 26.889, lng: 75.822 },
  { id: 'c', name: 'Volunteer C', lat: 26.917, lng: 75.824 },
];

export interface SafeZone extends Point {
  id: string;
  label: string;
  short: string;
  kind: 'hospital' | 'police' | 'pharmacy';
}

export const SAFE_ZONES: ReadonlyArray<SafeZone> = [
  { id: 'sz-hosp', label: 'City Hospital', short: 'H', kind: 'hospital', lat: 26.913, lng: 75.808 },
  { id: 'sz-pol', label: 'Police Post', short: 'P', kind: 'police', lat: 26.893, lng: 75.785 },
  { id: 'sz-ph', label: '24x7 Pharmacy', short: '+', kind: 'pharmacy', lat: 26.884, lng: 75.805 },
];

export function haversineKm(a: Point, b: Point) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function estimateEtaMinutes(distanceKm: number, speedKmh = 28) {
  if (distanceKm <= 0.1) return 1;
  return Math.max(1, Math.round((distanceKm / speedKmh) * 60));
}

export function rankVolunteers(origin: Point) {
  return VOLUNTEERS.map((v) => ({
    ...v,
    distanceKm: haversineKm(origin, v),
  })).sort((a, b) => a.distanceKm - b.distanceKm);
}

export const RANKED_VOLUNTEERS = rankVolunteers(SENDER);

/** Demo times in milliseconds; travel is heavily sped up. */
export const STATUS_AT_MS: Record<AlertStatus, number> = {
  active: 0,
  dispatched: 1500,
  en_route: 3000,
  arrived: 11000,
  assisting: 13000,
  resolved: 15500,
};
export const DURATION_MS = STATUS_AT_MS.resolved;

export function frameAtFrom(elapsedMs: number, distanceKm: number) {
  const status =
    [...STATUSES].reverse().find((s) => elapsedMs >= STATUS_AT_MS[s]) ?? 'active';
  const progress = Math.min(
    1,
    Math.max(0, (elapsedMs - STATUS_AT_MS.en_route) / (STATUS_AT_MS.arrived - STATUS_AT_MS.en_route)),
  );
  const etaMinutes =
    progress >= 1 ? 0 : estimateEtaMinutes(distanceKm * (1 - progress));
  return { status, progress, etaMinutes };
}

export function frameAt(elapsedMs: number) {
  const nearest = RANKED_VOLUNTEERS[0]!;
  return frameAtFrom(elapsedMs, nearest.distanceKm);
}

export function timelineFor(status: AlertStatus, silent: boolean, contacts = 2) {
  const nearest = RANKED_VOLUNTEERS[0]!;
  const lines: Record<AlertStatus, string[]> = {
    active: [
      `${silent ? 'Silent ' : ''}SOS alert created.`,
      `${contacts} emergency contacts logged.`,
    ],
    dispatched: [`${nearest.name} accepted (${nearest.distanceKm.toFixed(1)} km away).`],
    en_route: [`${nearest.name} is on the way.`],
    arrived: [`${nearest.name} has arrived.`],
    assisting: [`${nearest.name} is assisting.`],
    resolved: ['Alert resolved.'],
  };
  return STATUSES.slice(0, STATUSES.indexOf(status) + 1).flatMap((s) => lines[s]);
}
