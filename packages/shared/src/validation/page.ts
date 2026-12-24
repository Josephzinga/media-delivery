import { z } from "zod";
import {
  mediaKindSchema,
  publicMediaSchema,
  publishStatusSchema,
  richTextDocumentSchema,
  slugSchema,
} from "./cms.js";

const isoDateSchema = z.iso.datetime({
  offset: true,
  message: "La date doit être une date ISO valide.",
});

export const pageItemSchema = z.object({
  tag: z.string().trim().max(80).nullable().default(null),
  title: z.string().trim().min(1, "Le titre est requis.").max(160),
  description: richTextDocumentSchema.nullable().default(null),
  label: z.string().trim().max(80).nullable().default(null),
  href: z.string().trim().max(500).nullable().default(null),
  youtubeLink: z
    .string()
    .trim()
    .max(500, "Le lien YouTube ne peut pas dépasser 500 caractères.")
    .nullable()
    .default(null),
  image: publicMediaSchema.nullable().default(null),
  document: publicMediaSchema.nullable().default(null),
});
export type PageItem = z.infer<typeof pageItemSchema>;

/** Converts un texte brut en document Tiptap pour les contenus de départ. */
export function textToPageDoc(
  value: string | null | undefined,
): z.infer<typeof richTextDocumentSchema> | null {
  const lines = (value ?? "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;
  return {
    type: "doc",
    content: lines.map((line) => ({
      type: "paragraph",
      content: [{ type: "text", text: line }],
    })),
  };
}

/** Média de repli pour les visuels locaux des pages de départ. */
export function pageFallbackMedia(url: string, alt?: string) {
  return {
    id: `fallback-${url}`,
    url,
    kind: mediaKindSchema.parse("IMAGE"),
    mime: "image/jpeg",
    width: null,
    height: null,
    alt: alt ?? null,
    variants: null,
  };
}

/** Corps structuré d'une page de contenu (Émissions, Magazine, Supports…). */
export const pageBodySchema = z.object({
  eyebrow: z.string().trim().max(80).nullable().default(null),
  title: z.string().trim().min(1, "Le titre est requis.").max(160),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1000 caractères.")
    .nullable()
    .default(null),
  note: z.string().trim().max(500).nullable().default(null),
  items: z.array(pageItemSchema).max(12).default([]),
});
export type PageBody = z.infer<typeof pageBodySchema>;

export const pageIdParamSchema = z.object({
  id: z.string().trim().min(1).max(100),
});
export const pageSlugParamSchema = z.object({ slug: slugSchema });

export const pageFormSchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis.").max(160),
  slug: slugSchema.nullable().optional(),
  status: publishStatusSchema,
  body: pageBodySchema,
});
export type PageFormSchema = z.infer<typeof pageFormSchema>;

export const cmsPageSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  body: pageBodySchema,
  status: publishStatusSchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type CmsPage = z.infer<typeof cmsPageSchema>;

export const cmsPageListSchema = z.array(cmsPageSchema);

export const publicPageSchema = z.object({
  slug: z.string(),
  title: z.string(),
  body: pageBodySchema,
});
export type PublicPage = z.infer<typeof publicPageSchema>;

/**
 * Contenus de départ inspirés de la maquette. L'API les renvoie tant que la
 * page n'a pas été créée depuis l'ERP, puis l'ERP permet de les modifier.
 */
export const DEFAULT_PAGES: PublicPage[] = [
  {
    slug: "supports",
    title: "Conception graphique et impression",
    body: {
      eyebrow: "Design graphique · Impression",
      title: "Votre identité prend forme. Votre marque se remarque.",
      description:
        "Nous concevons et réalisons des supports de communication personnalisés, adaptés à l’identité visuelle et aux besoins de chaque client.",
      note: null,
      items: [
        { tag: "Print", title: "Affiches et flyers", description: null, label: null, href: null, youtubeLink: null, image: null, document: null },
        { tag: "Textile", title: "T-shirts, casquettes et vêtements", description: null, label: null, href: null, youtubeLink: null, image: null, document: null },
        { tag: "Publicité", title: "Kakémonos et supports publicitaires", description: null, label: null, href: null, youtubeLink: null, image: null, document: null },
        { tag: "Papeterie", title: "Cartes de visite, blocs-notes et stylos", description: null, label: null, href: null, youtubeLink: null, image: null, document: null },
        { tag: "Sur mesure", title: "Formats selon vos spécifications", description: null, label: null, href: null, youtubeLink: null, image: null, document: null },
      ],
    },
  },
  {
    slug: "emissions",
    title: "Nos émissions",
    body: {
      eyebrow: "Nos productions audiovisuelles",
      title: "Nos émissions",
      description:
        "Découvrez les émissions conçues, produites et présentées par SCOM, leurs concepts, leurs animateurs et leurs épisodes.",
      note: null,
      items: [
        {
          tag: "Podcast & échanges",
          title: "SCOM KIBARU",
          description: textToPageDoc(
            "Une émission de rencontres et de conversations avec des personnalités inspirantes, pour partager des parcours, des expériences et des idées.",
          ),
          label: null,
          href: null,
          youtubeLink: null,
          image: pageFallbackMedia("/images/portrait-man-working-as-engineer.jpg"),
          document: null,
        },
        {
          tag: "Culture urbaine",
          title: "Ligue de Freestyle",
          description: textToPageDoc(
            "Une émission dédiée à l’expression, au talent et à la compétition autour du freestyle.",
          ),
          label: null,
          href: null,
          youtubeLink: null,
          image: pageFallbackMedia(
            "/images/team-leader-online-videocall-with-workers-using-mobile-phone.jpg",
          ),
          document: null,
        },
        {
          tag: "Autres productions",
          title: "Nos autres émissions",
          description: textToPageDoc(
            "Retrouvez les programmes audiovisuels produits et présentés par SCOM, leurs épisodes et leurs temps forts.",
          ),
          label: null,
          href: null,
          youtubeLink: null,
          image: pageFallbackMedia(
            "/images/table-with-content-creator-stuff-camera-microphone-tripod-headphones-working-from-home.jpg",
          ),
          document: null,
        },
      ],
    },
  },
  {
    slug: "magazine",
    title: "Le Magazine SCOM",
    body: {
      eyebrow: "Nos publications",
      title: "Le Magazine SCOM",
      description:
        "Un espace éditorial pour découvrir nos magazines, dossiers, interviews et contenus thématiques.",
      note: "Retrouvez ici les éditions de nos magazines et nos prochaines publications.",
      items: [],
    },
  },
];
