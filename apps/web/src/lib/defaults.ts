import type { PublicPage, PublicSettings } from "./types";

/**
 * Fallbacks : le site reste présentable même si l'API est down.
 * Les valeurs réelles vivent dans la table Setting (isPublic = true),
 * modifiables depuis l'ERP sans déploiement.
 */
export const DEFAULT_SETTINGS: PublicSettings = {
  logo: null,
  agencyName: "SCOM",
  slogan: "Au cœur de votre visibilité",
  shortPresentation:
    "SCOM accompagne les entreprises, institutions, ONG, artistes et organisations dans la conception, la production et la diffusion de solutions de communication créatives et performantes.",
  about: null,
  home: {
    services: {
      eyebrow: "Ce que nous faisons",
      title: "Nos domaines d'expertise",
      description:
        "Des compétences complémentaires pour répondre à vos enjeux de communication, de visibilité et de développement.",
    },
    realisations: {
      eyebrow: "Portfolio",
      title: "Nos dernières réalisations",
      description:
        "Découvrez les projets conçus et produits par SCOM, du concept à la livraison.",
    },
    tenders: {
      eyebrow: "Opportunités & annonces",
      title: "Appels d'offres et opportunités",
      description:
        "Une rubrique dédiée à la diffusion d'annonces, de consultations et d'opportunités professionnelles.",
    },
    articles: {
      eyebrow: "Nos publications",
      title: "Actualités",
      description:
        "Un espace éditorial pour découvrir nos magazines, dossiers, interviews et contenus thématiques.",
    },
    cta: {
      eyebrow: "Parlons de votre projet",
      title: "Un projet ? Parlons-en.",
      description:
        "Vous avez un projet de communication, une campagne, un événement ou un besoin de production ? Notre équipe est à votre écoute.",
    },
  },
  phones: ["+223 78 73 53 18", "+223 78 98 37 27", "+223 44 55 95 28"],
  email: "scom.production223@gmail.com",
  // ⚠ À confirmer avec le client : plaquette dit Rue 181, cahier des charges dit Rue 152.
  address: "Kalaban Coura, Rue 152, Porte 500 – Bamako, Mali",
  rccm: "MA.BKO.2022.B.1621",
  whatsapp: "22378735318",
  socials: {
    facebook: "https://www.facebook.com/SCOMAGENCE",
    tiktok: null,
    x: null,
    youtube: null,
    instagram: null,
  },
};

/** Pages de contenu de départ, reprises de la maquette et éditables depuis l'ERP. */
export const DEFAULT_PAGES: PublicPage[] = [
  {
    slug: "supports",
    title: "Conception graphique et impression",
    body: {
      eyebrow: "Design graphique · Impression",
      title: "Votre identité prend forme. Votre marque se remarque.",
      description:
        "Nous concevons et réalisons des supports de communication personnalisés, adaptés à l’identité visuelle et aux besoins de chaque client.",
      note: null,
      items: [
        { tag: "Print", title: "Affiches et flyers" },
        { tag: "Textile", title: "T-shirts, casquettes et vêtements" },
        { tag: "Publicité", title: "Kakémonos et supports publicitaires" },
        { tag: "Papeterie", title: "Cartes de visite, blocs-notes et stylos" },
        { tag: "Sur mesure", title: "Formats selon vos spécifications" },
      ],
    },
  },
  {
    slug: "emissions",
    title: "Nos émissions",
    body: {
      eyebrow: "Nos productions audiovisuelles",
      title: "Nos émissions",
      description:
        "Découvrez les émissions conçues, produites et présentées par SCOM, leurs concepts, leurs animateurs et leurs épisodes.",
      note: null,
      items: [
        {
          tag: "Podcast & échanges",
          title: "SCOM KIBARU",
          description:
            "Une émission de rencontres et de conversations avec des personnalités inspirantes, pour partager des parcours, des expériences et des idées.",
        },
        {
          tag: "Culture urbaine",
          title: "Ligue de Freestyle",
          description:
            "Une émission dédiée à l’expression, au talent et à la compétition autour du freestyle.",
        },
        {
          tag: "Autres productions",
          title: "Nos autres émissions",
          description:
            "Retrouvez les programmes audiovisuels produits et présentés par SCOM, leurs épisodes et leurs temps forts.",
        },
      ],
    },
  },
  {
    slug: "magazine",
    title: "Le Magazine SCOM",
    body: {
      eyebrow: "Nos publications",
      title: "Le Magazine SCOM",
      description:
        "Un espace éditorial pour découvrir nos magazines, dossiers, interviews et contenus thématiques.",
      note: "Retrouvez ici les éditions de nos magazines et nos prochaines publications.",
      items: [],
    },
  },
];
