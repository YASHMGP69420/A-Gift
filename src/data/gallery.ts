import type { GalleryItem } from './types';

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'frame-01',
    index: '01',
    title: 'Crimson Silhouette I',
    lookTitle: 'Crimson Couture',
    shootDate: 'OCT 2026',
    caption: 'Low-key studio study in crimson silk crepe with architectural shoulder line.',
    // SWAP IMAGE: Replace with curated high-res gallery portrait
    imageUrl: '/images/gallery/frame-01.svg',
    imageAlt: 'Crimson Silhouette I editorial plate',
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
    imageUrl: '/images/gallery/frame-02.svg',
    imageAlt: 'Emerald Drape II editorial plate',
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
    imageUrl: '/images/gallery/frame-03.svg',
    imageAlt: 'Cobalt Structure III editorial plate',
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
    imageUrl: '/images/gallery/frame-04.svg',
    imageAlt: 'Champagne Atelier IV editorial plate',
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
    imageUrl: '/images/gallery/frame-05.svg',
    imageAlt: 'Noir Monochrome V editorial plate',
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
    imageUrl: '/images/gallery/frame-06.svg',
    imageAlt: 'Ivory Horizon VI editorial plate',
    aspect: 'landscape',
    spatial: { x: 3, y: 4, rotate: 1.2 },
  },
];
