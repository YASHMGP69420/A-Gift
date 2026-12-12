import type { HeroLook } from './types';

export const HERO_LOOKS: HeroLook[] = [
  {
    id: 'crimson-couture',
    index: '01',
    title: 'Crimson Couture',
    subtitle: 'Evening Silhouette · Studio Editorial',
    dressColorName: 'Deep Crimson Silk',
    // SWAP IMAGE: Replace with Sipra's Crimson Couture portrait URL or local /images/looks/look-01.jpg
    imageUrl: '/images/looks/look-01.svg',
    imageAlt: 'Sipra Mohanty editorial portrait in Crimson Couture silk gown',
    palette: {
      surfaceTint: '#1A060A',
      surfaceGlass: '#2B0C12',
      accentPrimary: '#E11D48',
      accentSecondary: '#FDA4AF',
      accentFg: '#FAF8F5',
    },
  },
  {
    id: 'midnight-emerald',
    index: '02',
    title: 'Midnight Emerald',
    subtitle: 'Architectural Drape · Monolith Study',
    dressColorName: 'Midnight Emerald Satin',
    // SWAP IMAGE: Replace with Sipra's Midnight Emerald portrait URL or local /images/looks/look-02.jpg
    imageUrl: '/images/looks/look-02.svg',
    imageAlt: 'Sipra Mohanty editorial portrait in Midnight Emerald satin',
    palette: {
      surfaceTint: '#041611',
      surfaceGlass: '#092920',
      accentPrimary: '#10B981',
      accentSecondary: '#6EE7B7',
      accentFg: '#FAF8F5',
    },
  },
  {
    id: 'electric-cobalt',
    index: '03',
    title: 'Electric Cobalt',
    subtitle: 'Kinetic Tailoring · Blue Hour Frame',
    dressColorName: 'Electric Cobalt Crepe',
    // SWAP IMAGE: Replace with Sipra's Electric Cobalt portrait URL or local /images/looks/look-03.jpg
    imageUrl: '/images/looks/look-03.svg',
    imageAlt: 'Sipra Mohanty editorial portrait in Electric Cobalt tailoring',
    palette: {
      surfaceTint: '#060D24',
      surfaceGlass: '#0E1B42',
      accentPrimary: '#3B82F6',
      accentSecondary: '#93C5FD',
      accentFg: '#FAF8F5',
    },
  },
  {
    id: 'champagne-gold',
    index: '04',
    title: 'Champagne Gold',
    subtitle: 'Luminous Atelier · Golden Hour Plate',
    dressColorName: 'Champagne Gold Lamé',
    // SWAP IMAGE: Replace with Sipra's Champagne Gold portrait URL or local /images/looks/look-04.jpg
    imageUrl: '/images/looks/look-04.svg',
    imageAlt: 'Sipra Mohanty editorial portrait in Champagne Gold lamé',
    palette: {
      surfaceTint: '#191408',
      surfaceGlass: '#29210E',
      accentPrimary: '#D4AF37',
      accentSecondary: '#F3E5AB',
      accentFg: '#FAF8F5',
    },
  },
];
