import type { PublicSettings } from './types';

/**
 * Fallbacks : le site reste présentable même si l'API est down.
 * Les valeurs réelles vivent dans la table Setting (isPublic = true),
 * modifiables depuis l'ERP sans déploiement.
 */
export const DEFAULT_SETTINGS: PublicSettings = {
  agencyName: 'SCOM',
  slogan: 'Au cœur de votre visibilité',
  phones: ['+223 78 73 53 18', '+223 78 98 37 27', '+223 44 55 95 28'],
  email: 'scom.production223@gmail.com',
  // ⚠ À confirmer avec le client : plaquette dit Rue 181, cahier des charges dit Rue 152.
  address: 'Kalaban Coura, Rue 152, Porte 500 – Bamako, Mali',
  rccm: 'MA.BKO.2022.B.1621',
  whatsapp: '22378735318',
  socials: {
    facebook: 'https://www.facebook.com/SCOMAGENCE',
    tiktok: null,
    x: null,
    youtube: null,
    instagram: null,
  },
};
