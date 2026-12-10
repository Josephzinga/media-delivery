import { z } from "zod";
import type { PublicMedia } from "@scom/shared";
import { api } from "./axios";

export const TENDER_TYPES = [
  "TENDER",
  "CALL_FOR_APPLICATIONS",
  "CALL_FOR_INTEREST",
  "NOTICE",
] as const;
export type TenderType = (typeof TENDER_TYPES)[number];

export const TENDER_STATUSES = ["DRAFT", "OPEN", "CLOSED", "CANCELLED"] as const;
export type TenderStatus = (typeof TENDER_STATUSES)[number];

export const TENDER_TYPE_LABELS: Record<TenderType, string> = {
  TENDER: "Appel d'offres",
  CALL_FOR_APPLICATIONS: "Appel à candidatures",
  CALL_FOR_INTEREST: "Appel à manifestations d'intérêt",
  NOTICE: "Avis",
};

export interface CmsTenderAttachment {
  mediaId?: string;
  label: string | null;
  media: PublicMedia | null;
}

export interface CmsTender {
  id: string;
  slug: string;
  title: string;
  type: TenderType;
  issuer: string;
  reference: string | null;
  description: unknown;
  conditions: unknown;
  deadline: string | null;
  status: TenderStatus;
  publishAt: string | null;
  unpublishAt: string | null;
  externalUrl: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  viewCount: number;
  clickCount: number;
  attachments: CmsTenderAttachment[];
  createdAt: string;
  updatedAt: string;
}

const dateTimeSchema = z.iso.datetime({
  offset: true,
  message: "La date doit être une date ISO valide.",
});

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional();

export const tenderFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Le titre doit contenir au moins 3 caractères.")
      .max(160, "Le titre ne peut pas dépasser 160 caractères."),
    slug: z
      .string()
      .trim()
      .max(160, "Le slug ne peut pas dépasser 160 caractères.")
      .optional(),
    type: z.enum(TENDER_TYPES),
    issuer: z
      .string()
      .trim()
      .min(2, "L'organisme émetteur est requis.")
      .max(160, "L'organisme ne peut pas dépasser 160 caractères."),
    reference: optionalText(120, "La référence ne peut pas dépasser 120 caractères."),
    descriptionText: optionalText(5000, "La description ne peut pas dépasser 5000 caractères."),
    conditionsText: optionalText(5000, "Les conditions ne peuvent pas dépasser 5000 caractères."),
    deadline: dateTimeSchema.nullable(),
    status: z.enum(TENDER_STATUSES),
    publishAt: dateTimeSchema.nullable(),
    unpublishAt: dateTimeSchema.nullable(),
    externalUrl: z
      .union([z.url("L'URL externe est invalide."), z.literal("")])
      .optional(),
    contactName: optionalText(120, "Le nom du contact ne peut pas dépasser 120 caractères."),
    contactEmail: z
      .union([z.email("L'adresse e-mail est invalide."), z.literal("")])
      .optional(),
    contactPhone: optionalText(60, "Le téléphone ne peut pas dépasser 60 caractères."),
    viewCount: z.number().int().min(0).max(1_000_000_000),
    clickCount: z.number().int().min(0).max(1_000_000_000),
    attachments: z
      .array(
        z.object({
          mediaId: z.string().min(1, "Le média de la pièce jointe est requis."),
          label: z.string().trim().max(120, "Le libellé ne peut pas dépasser 120 caractères.").nullable(),
        }),
      )
      .max(20, "Vous ne pouvez pas ajouter plus de 20 pièces jointes."),
  })
  .superRefine((value, context) => {
    if (value.publishAt && value.unpublishAt) {
      if (new Date(value.unpublishAt) <= new Date(value.publishAt)) {
        context.addIssue({
          code: "custom",
          path: ["unpublishAt"],
          message: "La date de dépublication doit être postérieure à la date de publication.",
        });
      }
    }
  });

export type TenderFormValues = z.infer<typeof tenderFormSchema>;

/** Payload envoyé à l'API CMS. Les champs texte deviennent des documents Tiptap. */
export function toTenderPayload(values: TenderFormValues) {
  const clean = (value: string) => (value.trim() ? value.trim() : null);

  return {
    title: values.title,
    slug: clean(values.slug ?? ""),
    type: values.type,
    issuer: values.issuer,
    reference: clean(values.reference ?? ""),
    description: textToRichText(values.descriptionText ?? ""),
    conditions: textToRichText(values.conditionsText ?? ""),
    deadline: values.deadline,
    status: values.status,
    publishAt: values.publishAt,
    unpublishAt: values.unpublishAt,
    externalUrl: clean(values.externalUrl ?? ""),
    contactName: clean(values.contactName ?? ""),
    contactEmail: clean(values.contactEmail ?? ""),
    contactPhone: clean(values.contactPhone ?? ""),
    viewCount: values.viewCount,
    clickCount: values.clickCount,
    attachments: values.attachments.map((attachment) => ({
      mediaId: attachment.mediaId,
      label: clean(attachment.label ?? ""),
    })),
  };
}

export function textToRichText(value: string): unknown | null {
  const lines = value
    .split("\n")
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

export function richTextToText(value: unknown): string {
  if (!value || typeof value !== "object") return "";

  type RichNode = { type?: string; text?: string; content?: RichNode[] };
  const node = value as RichNode;

  if (node.type === "text") return node.text ?? "";
  if (node.type === "paragraph" || node.type === "heading") {
    return (node.content ?? []).map(richTextToText).join("").trim();
  }

  return (node.content ?? [])
    .map(richTextToText)
    .filter(Boolean)
    .join("\n");
}

export function toDateTimeLocalValue(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export async function getCmsTenders(): Promise<CmsTender[]> {
  const response = await api.get("/cms/tenders");
  if (!response.data) {
    throw new Error("Impossible de charger les appels d'offres depuis l'API.");
  }
  return response.data;
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
