import type { CmsRealisation, RealisationQuickUpdateSchema } from "@scom/shared";
import { api } from "./axios";

export async function getCmsRealisations(): Promise<CmsRealisation[]> {
  const response = await api.get("/cms/realisations");
  if (response.status === 401) return [];
  if (!response.data) {
    throw new Error("Impossible de charger les réalisations depuis l’API.");
  }
  return response.data;
}

export async function quickUpdateRealisation(
  id: string,
  input: RealisationQuickUpdateSchema,
): Promise<CmsRealisation> {
  const response = await api.patch<CmsRealisation>(
    `/cms/realisations/${id}`,
    input,
  );
  return response.data;
}
