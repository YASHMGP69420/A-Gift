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
  imageAlt: string;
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

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  role: string;
  deliverables: string[];
}

export interface GalleryItem {
  id: string;
  index: string;
  title: string;
  lookTitle: string;
  imageUrl: string;
  imageAlt: string;
  aspect: 'portrait' | 'landscape' | 'square';
}
