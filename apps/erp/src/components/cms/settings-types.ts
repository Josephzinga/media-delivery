import type { PublicMedia, PublicSettings } from "@scom/shared";

export type { SettingsFormValues } from "@/lib/settings";

export type AboutValueItem = { title: string; description?: string | null };
export type AboutFigureItem = { value: string; label: string };
export type AboutTeamItem = {
  photo?: PublicMedia | null;
  description?: string | null;
};

export type HomeKey = keyof NonNullable<PublicSettings["home"]>;

export const HOME_SECTIONS: { key: HomeKey; label: string }[] = [
  { key: "services", label: "Domaines d'expertise" },
  { key: "realisations", label: "Réalisations" },
  { key: "tenders", label: "Appels d'offres" },
  { key: "articles", label: "Actualités" },
  { key: "cta", label: "Appel à l’action" },
];

export const SOCIAL_FIELDS: {
  name: `socials.${keyof PublicSettings["socials"]}`;
  label: string;
  placeholder: string;
}[] = [
  {
    name: "socials.facebook",
    label: "Facebook",
    placeholder: "https://www.facebook.com/…",
  },
  {
    name: "socials.instagram",
    label: "Instagram",
    placeholder: "https://www.instagram.com/…",
  },
  {
    name: "socials.tiktok",
    label: "TikTok",
    placeholder: "https://www.tiktok.com/…",
  },
  {
    name: "socials.x",
    label: "X",
    placeholder: "https://x.com/…",
  },
  {
    name: "socials.youtube",
    label: "YouTube",
    placeholder: "https://www.youtube.com/…",
  },
];

export function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "La sauvegarde des paramètres a échoué.";
  }
  const message = "message" in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string") return message;
  return "La sauvegarde des paramètres a échoué.";
}
