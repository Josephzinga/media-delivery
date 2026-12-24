export type MediaKind = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

export interface PublicMedia {
  id: string;
  url: string;
  kind: MediaKind;
  mime: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  variants: { thumb?: string; md?: string; lg?: string } | null;
}

export interface HomeSectionText {
  eyebrow?: string | null;
  title?: string | null;
  description?: string | null;
}

export interface AboutValue {
  title: string;
  description?: string | null;
}

export interface AboutKeyFigure {
  value: string;
  label: string;
}

export interface AboutDetails {
  values?: AboutValue[];
  team?: { photo?: PublicMedia | null; description?: string | null }[];
  keyFigures?: AboutKeyFigure[];
}

export interface PublicSettings {
  logo?: PublicMedia | null;
  agencyName: string;
  slogan: string;
  shortPresentation?: string | null;
  about?: unknown;
  whyUs?: string[] | null;
  aboutDetails?: AboutDetails;
  home?: {
    services?: HomeSectionText;
    realisations?: HomeSectionText;
    tenders?: HomeSectionText;
    articles?: HomeSectionText;
    cta?: HomeSectionText;
  };
  phones: string[];
  email: string;
  address: string;
  rccm?: string | null;
  whatsapp?: string | null;
  city?: string | null;
  openingHours?: string | null;
  ninea?: string | null;
  socials: {
    facebook?: string | null;
    tiktok?: string | null;
    x?: string | null;
    youtube?: string | null;
    instagram?: string | null;
  };
}

export interface PublicService {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  summary: unknown; // JSON Tiptap
  body: unknown; // JSON Tiptap
  offerings: string[];
  cover: PublicMedia | null;
  sortOrder: number;
}

export interface PublicRealisation {
  id: string;
  slug: string;
  title: string;
  clientName: string | null;
  serviceSlug: string | null;
  serviceTitle: string | null;
  completedOn: string | null;
  summary: string | null;
  body: unknown;
  cover: PublicMedia | null;
  videoUrl: string | null;
  featured: boolean;
  gallery: PublicMedia[];
}

export type TenderType =
  | 'TENDER'
  | 'CALL_FOR_APPLICATIONS'
  | 'CALL_FOR_INTEREST'
  | 'NOTICE';

export interface PublicTender {
  id: string;
  slug: string;
  title: string;
  type: TenderType;
  issuer: string;
  reference: string | null;
  description: unknown;
  conditions: unknown;
  deadline: string | null;
  /** Calculé côté API : deadline passée => false (badge « Clos » automatique, sans cron) */
  isOpen: boolean;
  externalUrl: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  attachments: { label: string | null; media: PublicMedia }[];
  publishedAt: string | null;
}

export interface PublicArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: unknown;
  cover: PublicMedia | null;
  categoryName: string | null;
  authorName: string | null;
  publishedAt: string | null;
}

export interface PageItem {
  tag?: string | null;
  title: string;
  description?: unknown;
  label?: string | null;
  href?: string | null;
  youtubeLink?: string | null;
  image?: PublicMedia | null;
  document?: PublicMedia | null;
}

export interface PageBody {
  eyebrow?: string | null;
  title: string;
  description?: string | null;
  note?: string | null;
  items?: PageItem[];
}

export interface PublicPage {
  slug: string;
  title: string;
  body: PageBody;
}

export interface PublicTeamMember {
  name: string;
  jobTitle: string;
  bio: string | null;
  photo: PublicMedia | null;
}
