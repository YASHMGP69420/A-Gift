import type { GalleryItem } from './types';

interface PlateSpec {
  file: string;
  title: string;
  lookTitle: string;
  shootDate: string;
  caption: string;
  accentColor: string;
  aspect: GalleryItem['aspect'];
}

const PLATE_SPECS: readonly PlateSpec[] = [
  { file: 'sip18.jpg', title: 'Starlight Bokeh I', lookTitle: 'Festive Magenta', shootDate: 'NOV 2026', caption: 'Evening fairy-light study in magenta embroidery and golden mustard.', accentColor: '#E11D48', aspect: 'portrait' },
  { file: 'sip31.jpg', title: 'Lakeside Bloom II', lookTitle: 'Crimson Floral', shootDate: 'OCT 2026', caption: 'Square medium-format study with white blossom along the calm lakefront.', accentColor: '#E11D48', aspect: 'square' },
  { file: 'sip16.jpeg', title: 'River Breeze III', lookTitle: 'Rust Organza', shootDate: 'OCT 2026', caption: 'Full-length riverside silhouette in embroidered rust-crimson organza.', accentColor: '#F59E0B', aspect: 'portrait' },
  { file: 'sip32.jpeg', title: 'Ikat Heritage IV', lookTitle: 'Sambalpuri Silk', shootDate: 'SEP 2026', caption: 'Rich magenta and noir ikat weave contrasted against turquoise stone steps.', accentColor: '#EC4899', aspect: 'portrait' },
  { file: 'sip4.jpeg', title: 'Golden Drape V', lookTitle: 'Champagne Gold', shootDate: 'AUG 2026', caption: 'Garden study in luminous champagne gold tissue saree and velvet.', accentColor: '#D4AF37', aspect: 'portrait' },
  { file: 'sip27.jpg', title: 'Dusk Horizon VI', lookTitle: 'Twilight Noir', shootDate: 'JUL 2026', caption: 'Pastel sunset ridge and still water framing a quiet over-the-shoulder glance.', accentColor: '#A78BFA', aspect: 'portrait' },
  { file: 'sip28.jpg', title: 'Morning Mist VII', lookTitle: 'Rose Kurta', shootDate: 'JUN 2026', caption: 'Golden-hour haze catching soft rose-pink embroidery in natural light.', accentColor: '#FDA4AF', aspect: 'portrait' },
  { file: 'sip22.jpeg', title: 'Open Road VIII', lookTitle: 'Weekend Striped', shootDate: 'MAY 2026', caption: 'Lakeside daylight frame in crisp striped pink shirt and denim.', accentColor: '#3B82F6', aspect: 'portrait' },
  { file: 'sip5.jpeg', title: 'Colonnade IX', lookTitle: 'Champagne Atelier', shootDate: 'APR 2026', caption: 'Marble steps and terracotta columns framing champagne organza.', accentColor: '#D4AF37', aspect: 'portrait' },
  { file: 'sip14.jpg', title: 'Riverbank Candid X', lookTitle: 'Sage Linen', shootDate: 'MAR 2026', caption: 'Overcast riverside candid in soft sage green and washed charcoal.', accentColor: '#D0FA3F', aspect: 'portrait' },
  { file: 'sip11.jpg', title: 'Sunlit Cobalt XI', lookTitle: 'Electric Cobalt', shootDate: 'MAR 2026', caption: 'Warm afternoon light on deep cobalt tailoring and silver jhumkas.', accentColor: '#3B82F6', aspect: 'landscape' },
  { file: 'sip17.jpeg', title: 'Boatsman Shore XII', lookTitle: 'Crimson Organza', shootDate: 'FEB 2026', caption: 'Profile against calm river waters with a wooden boat drifting behind.', accentColor: '#E11D48', aspect: 'landscape' },
  { file: 'sip21.jpeg', title: 'Emerald Canopy XIII', lookTitle: 'Midnight Emerald', shootDate: 'FEB 2026', caption: 'Close-up portrait framed by deep botanical greens and gold zari.', accentColor: '#D0FA3F', aspect: 'landscape' },
  { file: 'sip25.jpeg', title: 'Marble Steps XIV', lookTitle: 'Champagne Gold', shootDate: 'JAN 2026', caption: 'Architectural colonnade framing luminous tissue gold pleats.', accentColor: '#D4AF37', aspect: 'landscape' },
  { file: 'sip13.jpg', title: 'Misty Banks XV', lookTitle: 'Sage Linen', shootDate: 'JAN 2026', caption: 'Wide-frame riverside candid beneath overcast skies.', accentColor: '#6EE7B7', aspect: 'landscape' },
  { file: 'sip1.jpg', title: 'Velvet Portrait XVI', lookTitle: 'Evening Study', shootDate: 'DEC 2025', caption: 'Vertical studio-toned portrait with soft edge contrast.', accentColor: '#E11D48', aspect: 'portrait' },
  { file: 'sip6.jpeg', title: 'Courtyard Breeze XVII', lookTitle: 'Champagne Gold', shootDate: 'DEC 2025', caption: 'Fluid golden organza caught mid-stride in courtyard light.', accentColor: '#D4AF37', aspect: 'portrait' },
  { file: 'sip7.jpg', title: 'Bistro Frame XVIII', lookTitle: 'Azure Skirt', shootDate: 'NOV 2025', caption: 'Full-length cafe editorial in crisp white wrap top and floral blue.', accentColor: '#3B82F6', aspect: 'portrait' },
  { file: 'sip8.jpg', title: 'Mural Contrast XIX', lookTitle: 'Graphic Wall', shootDate: 'NOV 2025', caption: 'Bold monochrome wall art paired with cobalt floral pleats.', accentColor: '#3B82F6', aspect: 'portrait' },
  { file: 'sip12.jpg', title: 'Shoreline Pause XX', lookTitle: 'Sage Linen', shootDate: 'OCT 2025', caption: 'Full-length riverside frame in sage green and washed denim.', accentColor: '#D0FA3F', aspect: 'portrait' },
  { file: 'sip15.jpg', title: 'Overcast Calm XXI', lookTitle: 'Riverside Study', shootDate: 'OCT 2025', caption: 'Soft daylight portrait along the rocky riverbank.', accentColor: '#6EE7B7', aspect: 'portrait' },
  { file: 'sip19.jpg', title: 'Night Lanterns XXII', lookTitle: 'Festive Magenta', shootDate: 'SEP 2025', caption: 'Evening glow beneath warm string lights and city bokeh.', accentColor: '#EC4899', aspect: 'portrait' },
  { file: 'sip20.jpg', title: 'Golden Spark XXIII', lookTitle: 'Festive Magenta', shootDate: 'SEP 2025', caption: 'Candid smile framed by warm fairy lights after dusk.', accentColor: '#F59E0B', aspect: 'portrait' },
  { file: 'sip23.jpeg', title: 'Ridge Overlook XXIV', lookTitle: 'Weekend Striped', shootDate: 'AUG 2025', caption: 'Wide lakeside horizon framed behind soft pastel stripes.', accentColor: '#FDA4AF', aspect: 'landscape' },
  { file: 'sip24.png', title: 'Square Archive XXV', lookTitle: 'Editorial Square', shootDate: 'AUG 2025', caption: 'Balanced 1:1 composition preserved in its original frame.', accentColor: '#A78BFA', aspect: 'square' },
  { file: 'sip26.jpeg', title: 'Golden Horizon XXVI', lookTitle: 'Champagne Gold', shootDate: 'JUL 2025', caption: 'Wide courtyard frame highlighting warm tissue gold shimmer.', accentColor: '#D4AF37', aspect: 'landscape' },
  { file: 'sip29.jpg', title: 'Tree Shade XXVII', lookTitle: 'Rose Kurta', shootDate: 'JUL 2025', caption: 'Quiet candid beneath overhanging leaves in soft rose.', accentColor: '#FDA4AF', aspect: 'portrait' },
  { file: 'sip30.jpg', title: 'Soft Focus XXVIII', lookTitle: 'Rose Kurta', shootDate: 'JUN 2025', caption: 'Gentle sunlit profile framed in warm pastel tones.', accentColor: '#FDA4AF', aspect: 'portrait' },
  { file: 'sip33.jpeg', title: 'Turquoise Steps XXIX', lookTitle: 'Sambalpuri Silk', shootDate: 'JUN 2025', caption: 'Handloom ikat pallu draped across cool stone steps.', accentColor: '#EC4899', aspect: 'portrait' },
  { file: 'sip34.jpeg', title: 'Ikat Finale XXX', lookTitle: 'Sambalpuri Silk', shootDate: 'MAY 2025', caption: 'Closing lookbook study in magenta handloom and silver.', accentColor: '#E11D48', aspect: 'portrait' },
];

export const GALLERY_ITEMS: GalleryItem[] = PLATE_SPECS.map((spec, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    id: `frame-${num}`,
    index: num,
    title: spec.title,
    lookTitle: spec.lookTitle,
    shootDate: spec.shootDate,
    caption: spec.caption,
    imageUrl: `/images/originals/${spec.file.replace(/\.(jpg|jpeg|png)$/i, '.webp')}`,
    imageAlt: `${spec.title} — ${spec.lookTitle} editorial plate`,
    accentColor: spec.accentColor,
    aspect: spec.aspect,
    spatial: {
      x: ((idx % 5) - 2) * 3,
      y: ((idx % 3) - 1) * 5,
      rotate: ((idx % 4) - 1.5) * 1.1,
    },
  };
});
