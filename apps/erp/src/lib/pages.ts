import {
  cmsPageListSchema,
  cmsPageSchema,
  type CmsPage,
  type PublicMedia,
} from "@scom/shared";
import { api } from "./axios";

/** Extrait le texte d'un document Tiptap (ou d'une chaîne legacy) pour les aperçus. */
export function richTextToPlainText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (!value || typeof value !== "object") return "";

  const node = value as { text?: string; content?: unknown[] };
  if (typeof node.text === "string") return node.text;
  return (node.content ?? [])
    .map(richTextToPlainText)
    .filter(Boolean)
    .join(" ");
}

export async function getCmsPages(): Promise<CmsPage[]> {
  const response = await api.get("/cms/pages");
  if (!response.data) {
    throw new Error("Impossible de charger les pages depuis l'API.");
  }
  return cmsPageListSchema.parse(response.data);
}

export async function getCmsPageBySlug(slug: string): Promise<CmsPage> {
  const response = await api.get(`/cms/pages/slug/${encodeURIComponent(slug)}`);
  return cmsPageSchema.parse(response.data);
}

/** Upload une image ou un PDF dans le bucket sous la clé `slug/mediaId`. */
export async function uploadPageMedia(
  slug: string,
  file: File,
  alt?: string,
): Promise<PublicMedia> {
  const formData = new FormData();
  formData.append("file", file);
  if (alt?.trim()) formData.append("alt", alt.trim());

  const { data } = await api.post<PublicMedia>(
    `/cms/media/pages/${encodeURIComponent(slug)}/media`,
    formData,
  );
  return data;
}
