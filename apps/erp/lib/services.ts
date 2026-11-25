import { cmsServiceListSchema, type CmsService } from "@scom/shared";
import { api } from "./axios";

export async function getCmsServices(): Promise<CmsService[]> {
  const response = await api.get("/cms/services");
  if (response.status === 401) return [];
  if (!response.data) {
    throw new Error("Impossible de charger les services depuis l’API.");
  }
  return response.data;
}
