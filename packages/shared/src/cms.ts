import { z } from "zod";

export const PUBLISH_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export const publishStatusSchema = z.enum(PUBLISH_STATUSES);
export type PublishStatus = z.infer<typeof publishStatusSchema>;

export const MEDIA_KINDS = ["IMAGE", "VIDEO", "DOCUMENT"] as const;
export const mediaKindSchema = z.enum(MEDIA_KINDS);
export type MediaKind = z.infer<typeof mediaKindSchema>;

export const publicMediaVariantsSchema = z.object({
  thumb: z.string().min(1).optional(),
  md: z.string().min(1).optional(),
  lg: z.string().min(1).optional(),
});

export const publicMediaSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  kind: mediaKindSchema,
  mime: z.string().min(1),
  width: z.number().int().nonnegative().nullable(),
  height: z.number().int().nonnegative().nullable(),
  alt: z.string().nullable(),
  variants: publicMediaVariantsSchema.nullable(),
});
export type PublicMedia = z.infer<typeof publicMediaSchema>;

/** Document Tiptap stocké en JSON par l'API. */
export const richTextDocumentSchema = z.object({
  type: z.literal("doc"),
  content: z.array(z.record(z.string(), z.unknown())).optional(),
});
export type RichTextDocument = z.infer<typeof richTextDocumentSchema>;

export const publicSettingsSchema = z.object({
  agencyName: z.string().trim().min(1).max(160),
  slogan: z.string().trim().min(1).max(300),
  phones: z.array(z.string().trim().min(1).max(50)).max(10),
  email: z.email().max(254),
  address: z.string().trim().min(1).max(300),
  rccm: z.string().trim().max(100).nullable().default(null),
  whatsapp: z.string().trim().max(50).nullable().default(null),
  socials: z.object({
    facebook: z.string().trim().max(500).nullable().default(null),
    tiktok: z.string().trim().max(500).nullable().default(null),
    x: z.string().trim().max(500).nullable().default(null),
    youtube: z.string().trim().max(500).nullable().default(null),
    instagram: z.string().trim().max(500).nullable().default(null),
  }),
});
export type PublicSettings = z.infer<typeof publicSettingsSchema>;

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings =
  publicSettingsSchema.parse({
    agencyName: "SCOM",
    slogan: "Au cœur de votre visibilité",
    phones: ["+223 78 73 53 18", "+223 78 98 37 27", "+223 44 55 95 28"],
    email: "scom.production223@gmail.com",
    address: "Kalaban Coura, Rue 152, Porte 500 – Bamako, Mali",
    rccm: "MA.BKO.2022.B.1621",
    whatsapp: "22378735318",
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
  .min(1)
  .max(160)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Le slug ne peut contenir que des lettres, chiffres et tirets.",
  );

/**
 * Contrat du formulaire Service. Il est volontairement partagé entre le
 * formulaire ERP et la validation API afin d'éviter deux définitions divergentes.
 */
const serviceFieldsSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: slugSchema.optional(),
  tagline: z.string().trim().max(200).optional(),
  summary: z.string().trim().max(1000).optional(),
  body: richTextDocumentSchema.nullish(),
  offerings: z.array(z.string().trim().min(1).max(200)).max(30),
  coverId: z.string().trim().min(1).nullable().optional(),
  sortOrder: z.number().int().min(0).max(10_000),
  status: publishStatusSchema,
  publishAt: z.iso.datetime({ offset: true }).nullable().optional(),
  unpublishAt: z.iso.datetime({ offset: true }).nullable().optional(),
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

export const serviceFormSchema =
  serviceFieldsSchema.superRefine(validateServiceDates);
export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

/** Variante du contrat Service pour les formulaires qui n’édifient pas le média. */
export const serviceEditorSchema = serviceFieldsSchema
  .omit({
    body: true,
    coverId: true,
  })
  .superRefine(validateServiceDates);

export type ServiceEditorValues = z.infer<typeof serviceEditorSchema>;

export const publicServiceSchema = z.object({
  id: z.string().min(1),
  slug: slugSchema,
  title: z.string().min(1).max(160),
  tagline: z.string().nullable(),
  summary: z.string().nullable(),
  body: z.unknown().nullable(),
  offerings: z.array(z.string()).max(30),
  cover: publicMediaSchema.nullable(),
  sortOrder: z.number().int().min(0).max(10_000),
});
export type PublicService = z.infer<typeof publicServiceSchema>;

export const cmsServiceSchema = publicServiceSchema.extend({
  coverId: z.string().nullable(),
  status: publishStatusSchema,
  publishAt: z.iso.datetime({ offset: true }).nullable(),
  unpublishAt: z.iso.datetime({ offset: true }).nullable(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});
export type CmsService = z.infer<typeof cmsServiceSchema>;

export const publicServiceListSchema = z.array(publicServiceSchema);
export const cmsServiceListSchema = z.array(cmsServiceSchema);

export const serviceIdParamSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

export const serviceSlugParamSchema = z.object({
  slug: slugSchema,
});
