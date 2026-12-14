import type { PublicSettings } from "@scom/shared";
import { api } from "./axios";

export async function getCmsSettings(): Promise<PublicSettings> {
  const response = await api.get<PublicSettings>("/cms/settings");
  if (!response.data) {
    throw new Error("Impossible de charger les paramètres depuis l'API.");
  }
  return response.data;
}
