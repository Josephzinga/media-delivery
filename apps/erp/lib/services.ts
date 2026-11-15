import 'server-only';

import { cmsServiceListSchema, type CmsService } from '@scom/shared';
import { apiFetch } from './api';

export async function getCmsServices(): Promise<CmsService[]> {
  const response = await apiFetch('/cms/services');
  if (response.status === 401) return [];
  if (!response.ok) {
    throw new Error('Impossible de charger les services depuis l’API.');
  }

  const parsed = cmsServiceListSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Réponse CMS invalide pour la liste des services.');
  }

  return parsed.data;
}
