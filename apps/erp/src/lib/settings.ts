import type { z } from "zod";
import {
  publicSettingsSchema,
  textToRichTextDoc,
  type PublicSettings,
} from "@scom/shared";
import { api } from "./axios";

export type SettingsFormValues = z.input<typeof publicSettingsSchema>;

export async function getCmsSettings(): Promise<PublicSettings> {
  const response = await api.get<PublicSettings>("/cms/settings");
  if (!response.data) {
    throw new Error("Impossible de charger les paramètres depuis l'API.");
  }
  return response.data;
}

type HomeKey = keyof NonNullable<PublicSettings["home"]>;

/** Convertit les valeurs du formulaire en payload validé pour l'API CMS. */
export function toSettingsPayload(values: SettingsFormValues): PublicSettings {
  const cleanHomeSection = (key: HomeKey) => ({
    eyebrow: values.home?.[key]?.eyebrow?.trim() || null,
    title: values.home?.[key]?.title?.trim() || null,
    description: values.home?.[key]?.description?.trim() || null,
  });

  return publicSettingsSchema.parse({
    ...values,
    home: {
      services: cleanHomeSection("services"),
      realisations: cleanHomeSection("realisations"),
      tenders: cleanHomeSection("tenders"),
      articles: cleanHomeSection("articles"),
      cta: cleanHomeSection("cta"),
    },
    shortPresentation: values.shortPresentation?.trim() || null,
    about:
      typeof values.about === "string"
        ? textToRichTextDoc(values.about)
        : (values.about ?? null),
    whyUs: (values.whyUs ?? []).map((item) => item.trim()).filter(Boolean),
    aboutDetails: {
      values: (values.aboutDetails?.values ?? [])
        .map((item) => ({
          title: item.title?.trim() || "",
          description: item.description?.trim() || null,
        }))
        .filter((item) => item.title),
      team: (values.aboutDetails?.team ?? [])
        .map((item) => ({
          photo: item.photo ?? null,
          description: item.description?.trim() || null,
        }))
        .filter((item) => item.photo || item.description),
      keyFigures: (values.aboutDetails?.keyFigures ?? [])
        .map((item) => ({
          value: item.value?.trim() || "",
          label: item.label?.trim() || "",
        }))
        .filter((item) => item.value && item.label),
    },
    rccm: values.rccm?.trim() || null,
    whatsapp: values.whatsapp?.trim() || null,
    city: values.city?.trim() || null,
    openingHours: values.openingHours?.trim() || null,
    ninea: values.ninea?.trim() || null,
    socials: {
      facebook: values.socials.facebook?.trim() || null,
      instagram: values.socials.instagram?.trim() || null,
      tiktok: values.socials.tiktok?.trim() || null,
      x: values.socials.x?.trim() || null,
      youtube: values.socials.youtube?.trim() || null,
    },
  });
}
