export interface LookPalette {
  surfaceTint: string;
  surfaceGlass: string;
  accentPrimary: string;
  accentSecondary: string;
  accentFg: string;
}

export interface HeroLook {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  dressColorName: string;
  imageUrl: string;
  mobileImageUrl?: string;
  imageAlt: string;
  objectPosition?: string;
  mobileObjectPosition?: string;
  rightAnchored?: boolean;
  focalScale?: number;
  focalShiftX?: string;
  palette: LookPalette;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface ProfileData {
  name: string;
  brandMark: string;
  subtitle: string;
  role: string;
  city: string;
  availability: string;
  bookingEmail: string;
  socials: SocialLink[];
}

export interface ProjectGalleryImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  client: string;
  category: string;
  year: string;
  aspectRatio: '4:5' | '16:10';
  coverImage: string;
  coverAlt: string;
  summary: string;
  role: string;
  deliverables: string[];
  highlights: string[];
  repoUrl?: string;
  liveUrl?: string;
  galleryImages: ProjectGalleryImage[];
}

export interface GallerySpatialPosition {
  x: number;
  y: number;
  rotate: number;
}

export interface GalleryItem {
  id: string;
  index: string;
  title: string;
  lookTitle: string;
  shootDate: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  accentColor: string;
  aspect: 'portrait' | 'landscape' | 'square';
  spatial: GallerySpatialPosition;
}

export interface BirthdayMemoryNote {
  id: string;
  index: string;
  author: string;
  role: string;
  note: string;
  dateLabel: string;
  portraitUrl?: string;
  portraitAlt?: string;
  portraitObjectPosition?: string;
}

export interface CandleBlessing {
  index: string;
  label: string;
  message: string;
}

export interface BirthdayData {
  editionBadge: string;
  heroSubtitle: string;
  tributeEyebrow: string;
  tributeTitle: string;
  essayParagraphs: string[];
  memoryNotes: BirthdayMemoryNote[];
  wishEyebrow: string;
  wishTitle: string;
  wishMessage: string;
  relightLabel: string;
  candleBlessings: CandleBlessing[];
}

export interface PracticeDiscipline {
  id: string;
  index: string;
  title: string;
  tagline: string;
  summary: string;
  deliverables: string[];
  tools: string[];
  metric: {
    label: string;
    value: string;
  };
}

export interface CertificationItem {
  id: string;
  index: string;
  title: string;
  issuer: string;
  badge: string;
  summary: string;
  skills: string[];
}
