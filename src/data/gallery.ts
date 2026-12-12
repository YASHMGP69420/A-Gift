import type { GalleryItem } from './types';

const SEED_PLATES: readonly GalleryItem[] = [
  {
    id: 'frame-01',
    index: '01',
    title: 'Crimson Silhouette I',
    lookTitle: 'Crimson Couture',
    shootDate: 'OCT 2026',
    caption: 'Low-key studio study in crimson silk crepe with architectural shoulder line.',
    // SWAP IMAGE: Replace with curated high-res gallery portrait
    imageUrl: '/images/looks/look-01.jpg',
    imageAlt: 'Crimson Silhouette I editorial plate',
    accentColor: '#E11D48',
    aspect: 'portrait',
    spatial: { x: -4, y: -6, rotate: -2.2 },
  },
  {
    id: 'frame-02',
    index: '02',
    title: 'Emerald Drape II',
    lookTitle: 'Midnight Emerald',
    shootDate: 'SEP 2026',
    caption: 'Blue-hour courtyard study capturing fluid emerald satin in motion.',
    // SWAP IMAGE: Replace with curated high-res gallery portrait
    imageUrl: '/images/looks/look-02.jpg',
    imageAlt: 'Emerald Drape II editorial plate',
    accentColor: '#D0FA3F',
    aspect: 'portrait',
    spatial: { x: 6, y: 10, rotate: 1.8 },
  },
  {
    id: 'frame-03',
    index: '03',
    title: 'Cobalt Structure III',
    lookTitle: 'Electric Cobalt',
    shootDate: 'AUG 2026',
    caption: 'Wide-format framing pairing structured cobalt wool with travertine shadow.',
    // SWAP IMAGE: Replace with curated high-res gallery landscape frame
    imageUrl: '/images/looks/look-03.jpg',
    imageAlt: 'Cobalt Structure III editorial plate',
    accentColor: '#3B82F6',
    aspect: 'landscape',
    spatial: { x: -2, y: -3, rotate: -1.4 },
  },
  {
    id: 'frame-04',
    index: '04',
    title: 'Champagne Atelier IV',
    lookTitle: 'Champagne Gold',
    shootDate: 'JUL 2026',
    caption: 'Warm tungsten specular study on bias-cut champagne charmeuse.',
    // SWAP IMAGE: Replace with curated high-res gallery portrait
    imageUrl: '/images/looks/look-04.jpg',
    imageAlt: 'Champagne Atelier IV editorial plate',
    accentColor: '#F59E0B',
    aspect: 'portrait',
    spatial: { x: 5, y: -8, rotate: 2.5 },
  },
  {
    id: 'frame-05',
    index: '05',
    title: 'Noir Monochrome V',
    lookTitle: 'Obsidian Tailoring',
    shootDate: 'MAY 2026',
    caption: 'Square medium-format contact frame focused on silhouette and negative space.',
    // SWAP IMAGE: Replace with curated high-res gallery square frame
    imageUrl: '/images/projects/project-01.jpg',
    imageAlt: 'Noir Monochrome V editorial plate',
    accentColor: '#EC4899',
    aspect: 'square',
    spatial: { x: -6, y: 6, rotate: -1.8 },
  },
  {
    id: 'frame-06',
    index: '06',
    title: 'Ivory Horizon VI',
    lookTitle: 'Ivory Archive',
    shootDate: 'MAR 2026',
    caption: 'Daylight-diffused linen study closing the seasonal editorial sequence.',
    // SWAP IMAGE: Replace with curated high-res gallery landscape frame
    imageUrl: '/images/projects/project-03.jpg',
    imageAlt: 'Ivory Horizon VI editorial plate',
    accentColor: '#A78BFA',
    aspect: 'landscape',
    spatial: { x: 3, y: 4, rotate: 1.2 },
  },
];

const PLACEHOLDER_COUNT = 6;

export const GALLERY_ITEMS: GalleryItem[] = Array.from(
  { length: PLACEHOLDER_COUNT },
  (_, idx) => {
    const seed = SEED_PLATES[idx % SEED_PLATES.length]!;
    if (idx < SEED_PLATES.length) {
      return seed;
    }
    const num = String(idx + 1).padStart(2, '0');
    return {
      ...seed,
      id: `frame-${num}`,
      index: num,
      title: `${seed.lookTitle} · Plate ${num}`,
      imageAlt: `${seed.lookTitle} Plate ${num} editorial study`,
    };
  },
);
