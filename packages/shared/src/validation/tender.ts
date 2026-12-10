import { z } from "zod";
import {
  publicMediaSchema,
  richTextDocumentSchema,
  slugSchema,
} from "./cms.js";

export const TENDER_TYPES = [
  "TENDER",
  "CALL_FOR_APPLICATIONS",
  "CALL_FOR_INTEREST",
  "NOTICE",
] as const;
export const tenderTypeSchema = z.enum(TENDER_TYPES, {
  message: "Le type d'appel d'offres est invalide.",
});
export type TenderType = z.infer<typeof tenderTypeSchema>;

export const TENDER_STATUSES = ["DRAFT", "OPEN", "CLOSED", "CANCELLED"] as const;
export const tenderStatusSchema = z.enum(TENDER_STATUSES, {
  message: "Le statut de l'appel d'offres est invalide.",
});
export type TenderStatus = z.infer<typeof tenderStatusSchema>;

const isoDateSchema = z.iso.datetime({
  offset: true,
  message: "La date doit être une date ISO valide.",
});

const nullableDateSchema = isoDateSchema.nullable();

export const tenderIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "L'identifiant de l'appel d'offres est requis.")
    .max(100, "L'identifiant ne peut pas dépasser 100 caractères."),
});

export const tenderSlugParamSchema = z.object({ slug: slugSchema });

export const tenderAttachmentInputSchema = z.object({
  mediaId: z
    .string()
    .trim()
    .min(1, "L'identifiant du média est requis.")
    .max(100, "L'identifiant du média ne peut pas dépasser 100 caractères."),
  label: z
    .string()
    .trim()
    .max(120, "Le libellé ne peut pas dépasser 120 caractères.")
    .nullable()
    .default(null),
});
export type TenderAttachmentInput = z.infer<typeof tenderAttachmentInputSchema>;

/**
 * Contrat partagé entre le formulaire ERP et la validation API.
 * Les champs optionnels sont envoyés à null par l'ERP quand ils sont vides.
 */
export const tenderFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Le titre doit contenir au moins 3 caractères.")
      .max(160, "Le titre ne peut pas dépasser 160 caractères."),
    slug: slugSchema.nullable().optional(),
    type: tenderTypeSchema,
    issuer: z
      .string()
      .trim()
      .min(2, "L'organisme émetteur est requis.")
      .max(160, "L'organisme ne peut pas dépasser 160 caractères."),
    reference: z
      .string()
      .trim()
      .max(120, "La référence ne peut pas dépasser 120 caractères.")
      .nullable()
      .optional(),
    description: richTextDocumentSchema.nullable().optional(),
    conditions: richTextDocumentSchema.nullable().optional(),
    deadline: nullableDateSchema,
    status: tenderStatusSchema,
    publishAt: nullableDateSchema,
    unpublishAt: nullableDateSchema,
    externalUrl: z
      .url("L'URL externe est invalide.")
      .max(500, "L'URL externe ne peut pas dépasser 500 caractères.")
      .nullable()
      .optional(),
    contactName: z
      .string()
      .trim()
      .max(120, "Le nom du contact ne peut pas dépasser 120 caractères.")
      .nullable()
      .optional(),
    contactEmail: z
      .email("L'adresse e-mail est invalide.")
      .nullable()
      .optional(),
    contactPhone: z
      .string()
      .trim()
      .max(60, "Le téléphone ne peut pas dépasser 60 caractères.")
      .nullable()
      .optional(),
    viewCount: z.number().int().min(0).max(1_000_000_000).default(0),
    clickCount: z.number().int().min(0).max(1_000_000_000).default(0),
    attachments: z
      .array(tenderAttachmentInputSchema)
      .max(20, "Vous ne pouvez pas ajouter plus de 20 pièces jointes.")
      .default([]),
  })
  .superRefine((value, context) => {
    if (value.publishAt && value.unpublishAt) {
      if (new Date(value.unpublishAt) <= new Date(value.publishAt)) {
        context.addIssue({
          code: "custom",
          path: ["unpublishAt"],
          message:
            "La date de dépublication doit être postérieure à la date de publication.",
        });
      }
    }
  });
export type TenderFormSchema = z.infer<typeof tenderFormSchema>;

export const cmsTenderAttachmentSchema = z.object({
  mediaId: z.string(),
  label: z.string().nullable(),
  media: publicMediaSchema.nullable(),
});

export const cmsTenderSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  type: tenderTypeSchema,
  issuer: z.string(),
  reference: z.string().nullable(),
  description: z.unknown().nullable(),
  conditions: z.unknown().nullable(),
  deadline: nullableDateSchema,
  status: tenderStatusSchema,
  publishAt: nullableDateSchema,
  unpublishAt: nullableDateSchema,
  externalUrl: z.string().nullable(),
  contactName: z.string().nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
  viewCount: z.number().int().nonnegative(),
  clickCount: z.number().int().nonnegative(),
  attachments: z.array(cmsTenderAttachmentSchema),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type CmsTender = z.infer<typeof cmsTenderSchema>;

export const cmsTenderListSchema = z.array(cmsTenderSchema);

/** `isOpen` est calculé par l'API : une échéance passée clôt automatiquement l'appel. */
export const publicTenderSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  type: tenderTypeSchema,
  issuer: z.string(),
  reference: z.string().nullable(),
  description: z.unknown().nullable(),
  conditions: z.unknown().nullable(),
  deadline: nullableDateSchema,
  isOpen: z.boolean(),
  externalUrl: z.string().nullable(),
  contactName: z.string().nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
  attachments: z.array(cmsTenderAttachmentSchema),
  publishedAt: nullableDateSchema,
});
export type PublicTender = z.infer<typeof publicTenderSchema>;

export const publicTenderListSchema = z.array(publicTenderSchema);

export const publicTendersQuerySchema = z.object({
  open: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
export type PublicTendersQuery = z.infer<typeof publicTendersQuerySchema>;
