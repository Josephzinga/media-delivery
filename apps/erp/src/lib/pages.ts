import { cmsPageListSchema, type CmsPage } from "@scom/shared";
import { api } from "./axios";

export async function getCmsPages(): Promise<CmsPage[]> {
  const response = await api.get("/cms/pages");
  if (!response.data) {
    throw new Error("Impossible de charger les pages depuis l'API.");
  }
  return cmsPageListSchema.parse(response.data);
}
