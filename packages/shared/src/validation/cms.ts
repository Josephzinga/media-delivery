import { z } from "zod";

export const PUBLISH_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export const publishStatusSchema = z.enum(PUBLISH_STATUSES, {
  message: "Le statut de publication est invalide.",
});
export type PublishStatus = z.infer<typeof publishStatusSchema>;

export const MEDIA_KINDS = ["IMAGE", "VIDEO", "DOCUMENT"] as const;
export const mediaKindSchema = z.enum(MEDIA_KINDS, {
  message: "Le type de média est invalide.",
});
export type MediaKind = z.infer<typeof mediaKindSchema>;

export const publicMediaVariantsSchema = z.object({
  thumb: z.string().min(1, "La variante miniature est invalide.").optional(),
  md: z.string().min(1, "La variante moyenne est invalide.").optional(),
  lg: z.string().min(1, "La variante large est invalide.").optional(),
});

export const publicMediaSchema = z.object({
  id: z.string().min(1, "L'identifiant du média est requis."),
  url: z.string().min(1, "L'URL du média est requise."),
  kind: mediaKindSchema,
  mime: z.string().min(1, "Le type MIME du média est requis."),
  width: z
    .number({ message: "La largeur du média doit être un nombre." })
    .int("La largeur du média doit être un entier.")
    .nonnegative("La largeur du média ne peut pas être négative.")
    .nullable(),
  height: z
    .number({ message: "La hauteur du média doit être un nombre." })
    .int("La hauteur du média doit être un entier.")
    .nonnegative("La hauteur du média ne peut pas être négative.")
    .nullable(),
  alt: z.string().nullable(),
  variants: publicMediaVariantsSchema.nullable(),
});
export type PublicMedia = z.infer<typeof publicMediaSchema>;

/** Document Tiptap stocké en JSON par l'API. */
export const richTextDocumentSchema = z.object({
  type: z.literal("doc", {
    message: "Le document rich text doit être de type \"doc\".",
  }),
  content: z
    .array(
      z.record(z.string(), z.unknown()),
      { message: "Le contenu rich text doit être une liste." },
    )
    .optional(),
});
export type RichTextDocument = z.infer<typeof richTextDocumentSchema>;

/** Convertit un texte brut en document Tiptap (migration des anciens champs). */
export function textToRichTextDoc(
  value: string | null | undefined,
): RichTextDocument | null {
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

const homeSectionSchema = z.object({
  eyebrow: z.string().trim().max(80).nullable().default(null),
  title: z.string().trim().max(160).nullable().default(null),
  description: z.string().trim().max(600).nullable().default(null),
});

const EMPTY_HOME_SECTION = {
  eyebrow: null,
  title: null,
  description: null,
};

/** Textes éditables affichés sous chaque section de la page d'accueil. */
export const homeContentSchema = z.object({
  services: homeSectionSchema.default(EMPTY_HOME_SECTION),
  realisations: homeSectionSchema.default(EMPTY_HOME_SECTION),
  tenders: homeSectionSchema.default(EMPTY_HOME_SECTION),
  articles: homeSectionSchema.default(EMPTY_HOME_SECTION),
  cta: homeSectionSchema.default(EMPTY_HOME_SECTION),
});
export type HomeContent = z.infer<typeof homeContentSchema>;

const aboutValueSchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis.").max(160),
  description: z
    .string()
    .trim()
    .max(600, "La description ne peut pas dépasser 600 caractères.")
    .nullable()
    .default(null),
});

const aboutKeyFigureSchema = z.object({
  value: z.string().trim().min(1, "La valeur est requise.").max(60),
  label: z.string().trim().min(1, "Le libellé est requis.").max(120),
});

const aboutTeamItemSchema = z.object({
  photo: publicMediaSchema.nullable().default(null),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1000 caractères.")
    .nullable()
    .default(null),
});

/** Contenus complémentaires de la page « À propos ». */
export const aboutContentSchema = z.object({
  values: z.array(aboutValueSchema).max(12).default([]),
  team: z.array(aboutTeamItemSchema).max(8).default([]),
  keyFigures: z.array(aboutKeyFigureSchema).max(8).default([]),
});
export type AboutContent = z.infer<typeof aboutContentSchema>;

export const publicSettingsSchema = z.object({
  logo: publicMediaSchema.nullable().default(null),
  agencyName: z
    .string()
    .trim()
    .min(1, "Le nom de l'agence est requis.")
    .max(160, "Le nom de l'agence ne peut pas dépasser 160 caractères."),
  slogan: z
    .string()
    .trim()
    .min(1, "Le slogan est requis.")
    .max(300, "Le slogan ne peut pas dépasser 300 caractères."),
  shortPresentation: z
    .string()
    .trim()
    .max(500, "La présentation courte ne peut pas dépasser 500 caractères.")
    .nullable()
    .default(null),
  home: homeContentSchema.default({
    services: EMPTY_HOME_SECTION,
    realisations: EMPTY_HOME_SECTION,
    tenders: EMPTY_HOME_SECTION,
    articles: EMPTY_HOME_SECTION,
    cta: EMPTY_HOME_SECTION,
  }),
  about: richTextDocumentSchema.nullable().default(null),
  whyUs: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Un élément ne peut pas être vide.")
        .max(200, "Un élément ne peut pas dépasser 200 caractères."),
    )
    .max(10, "Vous ne pouvez pas ajouter plus de 10 points.")
    .nullable()
    .default(null),
  aboutDetails: aboutContentSchema.default({
    values: [],
    team: [],
    keyFigures: [],
  }),
  phones: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Le numéro de téléphone est requis.")
        .max(50, "Le numéro de téléphone ne peut pas dépasser 50 caractères."),
    )
    .max(10, "Vous ne pouvez pas ajouter plus de 10 numéros de téléphone."),
  email: z
    .email({ message: "Veuillez entrer une adresse e-mail valide." })
    .max(254, "L'adresse e-mail ne peut pas dépasser 254 caractères."),
  address: z
    .string()
    .trim()
    .min(1, "L'adresse est requise.")
    .max(300, "L'adresse ne peut pas dépasser 300 caractères."),
  rccm: z
    .string()
    .trim()
    .max(100, "Le RCCM ne peut pas dépasser 100 caractères.")
    .nullable()
    .default(null),
  whatsapp: z
    .string()
    .trim()
    .max(50, "Le numéro WhatsApp ne peut pas dépasser 50 caractères.")
    .nullable()
    .default(null),
  city: z
    .string()
    .trim()
    .max(120, "La ville ne peut pas dépasser 120 caractères.")
    .nullable()
    .default(null),
  openingHours: z
    .string()
    .trim()
    .max(200, "Les horaires ne peuvent pas dépasser 200 caractères.")
    .nullable()
    .default(null),
  ninea: z
    .string()
    .trim()
    .max(100, "Le NINEA ne peut pas dépasser 100 caractères.")
    .nullable()
    .default(null),
  socials: z.object({
    facebook: z
      .string()
      .trim()
      .max(500, "Le lien Facebook ne peut pas dépasser 500 caractères.")
      .nullable()
      .default(null),
    tiktok: z
      .string()
      .trim()
      .max(500, "Le lien TikTok ne peut pas dépasser 500 caractères.")
      .nullable()
      .default(null),
    x: z
      .string()
      .trim()
      .max(500, "Le lien X ne peut pas dépasser 500 caractères.")
      .nullable()
      .default(null),
    youtube: z
      .string()
      .trim()
      .max(500, "Le lien YouTube ne peut pas dépasser 500 caractères.")
      .nullable()
      .default(null),
    instagram: z
      .string()
      .trim()
      .max(500, "Le lien Instagram ne peut pas dépasser 500 caractères.")
      .nullable()
      .default(null),
  }),
});
export type PublicSettings = z.infer<typeof publicSettingsSchema>;

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings =
  publicSettingsSchema.parse({
    logo: null,
    agencyName: "SCOM",
    slogan: "Au cœur de votre visibilité",
    shortPresentation: null,
    about: textToRichTextDoc(
      "SCOM est une agence de communication globale basée à Bamako, au Mali. Nous accompagnons institutions et entreprises sur le digital, l'audiovisuel, la culture et l'événementiel.",
    ),
    whyUs: [
      "Une équipe jeune, dynamique et créative",
      "Une expertise multidisciplinaire en communication et production multimédia",
      "Une parfaite connaissance du marché malien et des standards internationaux",
      "Un matériel audiovisuel professionnel et adapté à tous types de projets",
      "Un accompagnement personnalisé et orienté résultats",
      "Le respect des délais et des engagements",
      "Des tarifs compétitifs et accessibles",
    ],
    aboutDetails: {
      values: [],
      team: [],
      keyFigures: [],
    },
    home: {
      services: {
        eyebrow: "Ce que nous faisons",
        title: "Nos domaines d'expertise",
        description:
          "Des compétences complémentaires pour répondre à vos enjeux de communication, de visibilité et de développement.",
      },
      realisations: {
        eyebrow: "Portfolio",
        title: "Nos dernières réalisations",
        description:
          "Découvrez les projets conçus et produits par SCOM, du concept à la livraison.",
      },
      tenders: {
        eyebrow: "Opportunités & annonces",
        title: "Appels d'offres et opportunités",
        description:
          "Une rubrique dédiée à la diffusion d'annonces, de consultations et d'opportunités professionnelles.",
      },
      articles: {
        eyebrow: "Nos publications",
        title: "Actualités",
        description:
          "Un espace éditorial pour découvrir nos magazines, dossiers, interviews et contenus thématiques.",
      },
      cta: {
        eyebrow: "Parlons de votre projet",
        title: "Un projet ? Parlons-en.",
        description:
          "Vous avez un projet de communication, une campagne, un événement ou un besoin de production ? Notre équipe est à votre écoute.",
      },
    },
    phones: ["+223 78 73 53 18", "+223 78 98 37 27", "+223 44 55 95 28"],
    email: "scom.production223@gmail.com",
    address: "Kalaban Coura, Rue 152, Porte 500 – Bamako, Mali",
    rccm: "MA.BKO.2022.B.1621",
    whatsapp: "22378735318",
    city: "Bamako",
    openingHours: "Lundi – Vendredi : 08h00 – 18h00",
    ninea: null,
    socials: {
      facebook: "https://www.facebook.com/SCOMAGENCE",
      tiktok: null,
      x: null,
      youtube: null,
      instagram: null,
    },
  });

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Le slug est requis.")
  .max(160, "Le slug ne peut pas dépasser 160 caractères.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Le slug ne peut contenir que des lettres minuscules, chiffres et tirets.",
  );

/**
 * Contrat du formulaire Service. Il est volontairement partagé entre le
 * formulaire ERP et la validation API afin d'éviter deux définitions divergentes.
 */
const ServiceFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit contenir au moins 3 caractères.")
    .max(160, "Le titre ne peut pas dépasser 160 caractères."),
  slug: slugSchema.optional(),
  tagline: z
    .string()
    .trim()
    .max(200, "L'accroche ne peut pas dépasser 200 caractères.")
    .optional(),
  summary: richTextDocumentSchema.nullish(),
  body: richTextDocumentSchema.nullish(),
  offerings: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Une prestation ne peut pas être vide.")
        .max(200, "Une prestation ne peut pas dépasser 200 caractères."),
    )
    .max(30, "Vous ne pouvez pas ajouter plus de 30 prestations."),
  coverId: z
    .string()
    .trim()
    .min(1, "L'identifiant de l'image de couverture est invalide.")
    .nullable()
    .optional(),
  sortOrder: z
    .number({ message: "L'ordre d'affichage doit être un nombre." })
    .int("L'ordre d'affichage doit être un entier.")
    .min(0, "L'ordre d'affichage ne peut pas être négatif.")
    .max(10_000, "L'ordre d'affichage ne peut pas dépasser 10 000."),
  status: publishStatusSchema,
  publishAt: z.iso
    .datetime({
      offset: true,
      message: "La date de publication doit être une date ISO valide.",
    })
    .nullable()
    .optional(),
  unpublishAt: z.iso
    .datetime({
      offset: true,
      message: "La date de dépublication doit être une date ISO valide.",
    })
    .nullable()
    .optional(),
});

function validateServiceDates(
  value: {
    publishAt?: string | null | undefined;
    unpublishAt?: string | null | undefined;
  },
  context: z.RefinementCtx,
): void {
  if (!value.publishAt || !value.unpublishAt) return;

  if (new Date(value.unpublishAt) <= new Date(value.publishAt)) {
    context.addIssue({
      code: "custom",
      path: ["unpublishAt"],
      message:
        "La date de dépublification doit être postérieure à la date de publication.",
    });
  }
}

export const ServiceFormSchema =
  ServiceFieldsSchema.superRefine(validateServiceDates);
export type ServiceFormSchema = z.infer<typeof ServiceFormSchema>;

/** Variante du contrat Service pour le formulaire ERP (média de couverture inclus). */
export const ServiceEditorSchema =
  ServiceFieldsSchema.superRefine(validateServiceDates);

export type ServiceEditorSchema = z.infer<typeof ServiceEditorSchema>;

export const publicServiceSchema = z.object({
  id: z.string().min(1, "L'identifiant du service est requis."),
  slug: slugSchema,
  title: z
    .string()
    .min(1, "Le titre du service est requis.")
    .max(160, "Le titre du service ne peut pas dépasser 160 caractères."),
  tagline: z.string().nullable(),
  summary: richTextDocumentSchema.nullable(),
  body: z.unknown().nullable(),
  offerings: z
    .array(z.string())
    .max(30, "Vous ne pouvez pas avoir plus de 30 prestations."),
  cover: publicMediaSchema.nullable(),
  sortOrder: z
    .number({ message: "L'ordre d'affichage doit être un nombre." })
    .int("L'ordre d'affichage doit être un entier.")
    .min(0, "L'ordre d'affichage ne peut pas être négatif.")
    .max(10_000, "L'ordre d'affichage ne peut pas dépasser 10 000."),
});
export type PublicService = z.infer<typeof publicServiceSchema>;

export const cmsServiceSchema = publicServiceSchema.extend({
  coverId: z.string().nullable(),
  status: publishStatusSchema,
  publishAt: z.iso
    .datetime({
      offset: true,
      message: "La date de publication doit être une date ISO valide.",
    })
    .nullable(),
  unpublishAt: z.iso
    .datetime({
      offset: true,
      message: "La date de dépublication doit être une date ISO valide.",
    })
    .nullable(),
  createdAt: z.iso.datetime({
    offset: true,
    message: "La date de création doit être une date ISO valide.",
  }),
  updatedAt: z.iso.datetime({
    offset: true,
    message: "La date de mise à jour doit être une date ISO valide.",
  }),
});
export type CmsService = z.infer<typeof cmsServiceSchema>;

export const publicServiceListSchema = z.array(publicServiceSchema);
export const cmsServiceListSchema = z.array(cmsServiceSchema);

export const serviceIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "L'identifiant du service est requis.")
    .max(100, "L'identifiant du service ne peut pas dépasser 100 caractères."),
});

export const serviceSlugParamSchema = z.object({
  slug: slugSchema,
});

export const realisationIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "L'identifiant de la réalisation est requis.")
    .max(100, "L'identifiant de la réalisation ne peut pas dépasser 100 caractères."),
});

const RealisationFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit contenir au moins 3 caractères.")
    .max(160, "Le titre ne peut pas dépasser 160 caractères."),
  slug: slugSchema.optional(),
  clientName: z
    .string()
    .trim()
    .max(160, "Le nom du client ne peut pas dépasser 160 caractères.")
    .optional(),
  serviceId: z
    .string()
    .trim()
    .min(1, "L'identifiant du service est invalide.")
    .nullable()
    .optional(),
  completedOn: z.iso
    .datetime({
      offset: true,
      message: "La date de réalisation doit être une date ISO valide.",
    })
    .nullable()
    .optional(),
  summary: z
    .string()
    .trim()
    .max(1000, "Le résumé ne peut pas dépasser 1000 caractères.")
    .optional(),
  body: richTextDocumentSchema.nullish(),
  coverId: z
    .string()
    .trim()
    .min(1, "L'identifiant de l'image de couverture est invalide.")
    .nullable()
    .optional(),
  videoUrl: z
    .string()
    .trim()
    .max(500, "L'URL de la vidéo ne peut pas dépasser 500 caractères.")
    .url("L'URL de la vidéo est invalide.")
    .nullable()
    .optional()
    .or(z.literal("")),
  featured: z.boolean({ message: "La mise en avant doit être un booléen." }).default(false),
  sortOrder: z
    .number({ message: "L'ordre d'affichage doit être un nombre." })
    .int("L'ordre d'affichage doit être un entier.")
    .min(0, "L'ordre d'affichage ne peut pas être négatif.")
    .max(10_000, "L'ordre d'affichage ne peut pas dépasser 10 000."),
  status: publishStatusSchema,
  publishAt: z.iso
    .datetime({
      offset: true,
      message: "La date de publication doit être une date ISO valide.",
    })
    .nullable()
    .optional(),
  unpublishAt: z.iso
    .datetime({
      offset: true,
      message: "La date de dépublication doit être une date ISO valide.",
    })
    .nullable()
    .optional(),
});

function validateRealisationDates(
  value: {
    publishAt?: string | null | undefined;
    unpublishAt?: string | null | undefined;
  },
  context: z.RefinementCtx,
): void {
  if (!value.publishAt || !value.unpublishAt) return;
  if (new Date(value.unpublishAt) <= new Date(value.publishAt)) {
    context.addIssue({
      code: "custom",
      path: ["unpublishAt"],
      message:
        "La date de dépublification doit être postérieure à la date de publication.",
    });
  }
}

export const RealisationFormSchema =
  RealisationFieldsSchema.superRefine(validateRealisationDates);
export type RealisationFormSchema = z.infer<typeof RealisationFormSchema>;

export const RealisationEditorSchema = RealisationFieldsSchema.omit({
  body: true,
}).superRefine(validateRealisationDates);
export type RealisationEditorSchema = z.infer<typeof RealisationEditorSchema>;

export const publicRealisationSchema = z.object({
  id: z.string().min(1, "L'identifiant de la réalisation est requis."),
  slug: slugSchema,
  title: z
    .string()
    .min(1, "Le titre de la réalisation est requis.")
    .max(160, "Le titre de la réalisation ne peut pas dépasser 160 caractères."),
  clientName: z.string().nullable(),
  serviceId: z.string().nullable(),
  serviceSlug: z.string().nullable(),
  serviceTitle: z.string().nullable(),
  completedOn: z.iso.datetime({ offset: true }).nullable(),
  summary: z.string().nullable(),
  body: z.unknown().nullable(),
  cover: publicMediaSchema.nullable(),
  gallery: z.array(publicMediaSchema),
  videoUrl: z.string().nullable(),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(10_000),
});
export type PublicRealisation = z.infer<typeof publicRealisationSchema>;

export const cmsRealisationSchema = publicRealisationSchema.extend({
  coverId: z.string().nullable(),
  status: publishStatusSchema,
  publishAt: z.iso.datetime({ offset: true }).nullable(),
  unpublishAt: z.iso.datetime({ offset: true }).nullable(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});
export type CmsRealisation = z.infer<typeof cmsRealisationSchema>;

export const cmsRealisationListSchema = z.array(cmsRealisationSchema);
export const publicRealisationListSchema = z.array(publicRealisationSchema);

export const RealisationQuickUpdateSchema = z.object({
  status: publishStatusSchema.optional(),
  sortOrder: z
    .number({ message: "L'ordre d'affichage doit être un nombre." })
    .int("L'ordre d'affichage doit être un entier.")
    .min(0, "L'ordre d'affichage ne peut pas être négatif.")
    .max(10_000, "L'ordre d'affichage ne peut pas dépasser 10 000.")
    .optional(),
});
export type RealisationQuickUpdateSchema = z.infer<
  typeof RealisationQuickUpdateSchema
>;
