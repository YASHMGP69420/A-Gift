import type { ProjectItem } from './types';

export const PROJECTS: ProjectItem[] = [
  // SWAP PROJECT: Replace with Sipra's first featured campaign or case study
  {
    id: 'velvet-noir-campaign',
    index: '01',
    title: 'Velvet Noir Autumn Campaign',
    client: 'Maison Vespera',
    category: 'Editorial & Campaign',
    year: '2026',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-01.svg',
    coverAlt: 'Velvet Noir Autumn Campaign — sculptural crimson evening silhouette',
    summary:
      'Lead studio campaign exploring sculptural evening silhouettes under low-key directional lighting, balancing architectural poise with fluid silk movement.',
    role: 'Lead Model & Creative Direction',
    deliverables: ['Key Visuals', 'Motion Stills', 'Lookbook Spread'],
    highlights: [
      'Featured across 14-page autumn print monograph and flagship window installations',
      'Directed pose choreography and fabric tension across 6 couture silhouettes',
      'Delivered high-contrast studio plates calibrated for matte archival paper',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-01.svg',
        alt: 'Velvet Noir key visual plate I',
        caption: 'Plate I — Sculptural crimson drape under single-source tungsten key',
      },
      {
        url: '/images/gallery/frame-01.svg',
        alt: 'Velvet Noir backstage study',
        caption: 'Plate II — Backstage silhouette alignment study',
      },
    ],
  },
  // SWAP PROJECT: Replace with Sipra's second featured campaign or film
  {
    id: 'atelier-monolith',
    index: '02',
    title: 'Atelier Monolith',
    client: 'Kuroda Studio',
    category: 'Runway & Film',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-02.svg',
    coverAlt: 'Atelier Monolith — emerald resort silhouette against architectural concrete',
    summary:
      'Architectural resort collection filmed across brutalist concrete courtyards at blue hour, pairing elongated tailoring with deep emerald tones.',
    role: 'Principal Talent',
    deliverables: ['Campaign Film', 'Print Monograph', 'Digital Exhibition'],
    highlights: [
      'Opened the digital runway presentation with a continuous 90-second tracking sequence',
      'Shot on medium-format film and 35mm anamorphic motion stock at twilight',
      'Selected for seasonal editorial showcase in Milan and Mumbai',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-02.svg',
        alt: 'Atelier Monolith courtyard wide frame',
        caption: 'Plate I — Courtyard elevation at blue hour',
      },
      {
        url: '/images/gallery/frame-02.svg',
        alt: 'Atelier Monolith emerald drape close-up',
        caption: 'Plate II — Tailored lapel and deep emerald pleat detail',
      },
    ],
  },
  // SWAP PROJECT: Replace with Sipra's third featured beauty/portrait series
  {
    id: 'lumiere-chromatic-study',
    index: '03',
    title: 'Lumière Chromatic Study',
    client: 'Atelier Solis',
    category: 'Beauty & Portrait',
    year: '2025',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-03.svg',
    coverAlt: 'Lumière Chromatic Study — cobalt and gold pigment portrait study',
    summary:
      'Close-focus chromatic portrait series pairing metallic pigments and electric cobalt tailoring with raw unbleached linen textures.',
    role: 'Model & Styling Collaborator',
    deliverables: ['Portrait Series', 'In-Store Display', 'Editorial Feature'],
    highlights: [
      'Co-curated tonal palette bridging electric cobalt silk and warm champagne highlights',
      'Produced 18 archival close-up plates with zero heavy skin retouching',
      'Exhibited as large-format backlit transparencies at flagship launch',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-03.svg',
        alt: 'Lumière Chromatic Study cobalt portrait',
        caption: 'Plate I — Electric cobalt refraction study',
      },
      {
        url: '/images/gallery/frame-03.svg',
        alt: 'Lumière Chromatic Study tonal profile',
        caption: 'Plate II — Profile study with directional rim light',
      },
    ],
  },
  // SWAP PROJECT: Replace with Sipra's fourth featured editorial/digital direction project
  {
    id: 'solstice-digital-anthology',
    index: '04',
    title: 'Solstice Digital Anthology',
    client: 'Édition Nuit',
    category: 'Digital & Art Direction',
    year: '2025',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-04.svg',
    coverAlt: 'Solstice Digital Anthology — champagne gold editorial panorama',
    summary:
      'Interactive seasonal anthology combining champagne-gold couture plates, spatial typography, and kinetic lookbook pacing for web and print.',
    role: 'Creative Lead & Featured Subject',
    deliverables: ['Interactive Lookbook', 'Art Direction', 'Soundscape Curation'],
    highlights: [
      'Unified print typography grids with responsive spatial web choreography',
      'Curated 4-chapter visual narrative spanning dawn to midnight palettes',
      'Featured in independent design and fashion annuals',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-04.svg',
        alt: 'Solstice Digital Anthology champagne panorama',
        caption: 'Plate I — Champagne atelier horizontal spread',
      },
      {
        url: '/images/gallery/frame-04.svg',
        alt: 'Solstice Digital Anthology detail study',
        caption: 'Plate II — Warm gold specular highlight study',
      },
    ],
  },
];
