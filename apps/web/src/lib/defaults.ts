import type { PublicMedia, PublicPage, PublicSettings } from "./types";

const textToDoc = (text: string) => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text }] }],
});

const fallbackMedia = (url: string): PublicMedia => ({
  id: `fallback-${url}`,
  url,
  kind: "IMAGE",
  mime: "image/jpeg",
  width: null,
  height: null,
  alt: null,
  variants: null,
});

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
  about: textToDoc(
    "SCOM est une agence de communication et de production multimédia basée à Bamako, au Mali. Nous accompagnons institutions et entreprises sur le digital, l’audiovisuel, la culture et l’événementiel.",
  ),
  whyUs: [
    "Une équipe jeune, dynamique et créative",
    "Une expertise multidisciplinaire en communication et production multimédia",
    "Une parfaite connaissance du marché malien et des standards internationaux",
    "Un matériel audiovisuel professionnel et adapté à tous types de projets",
    "Un accompagnement personnalisé et orienté résultats",
    "Le respect des délais et des engagements",
    "Des tarifs compétitifs et accessibles",
  ],
  aboutDetails: {
    values: [],
    team: [],
    keyFigures: [],
  },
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
  city: "Bamako",
  openingHours: "Lundi – Vendredi : 08h00 – 18h00",
  ninea: null,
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
          description: textToDoc(
            "Une émission de rencontres et de conversations avec des personnalités inspirantes, pour partager des parcours, des expériences et des idées.",
          ),
          image: fallbackMedia("/images/portrait-man-working-as-engineer.jpg"),
          document: null,
          youtubeLink: null,
        },
        {
          tag: "Culture urbaine",
          title: "Ligue de Freestyle",
          description: textToDoc(
            "Une émission dédiée à l’expression, au talent et à la compétition autour du freestyle.",
          ),
          image: fallbackMedia(
            "/images/team-leader-online-videocall-with-workers-using-mobile-phone.jpg",
          ),
          document: null,
          youtubeLink: null,
        },
        {
          tag: "Autres productions",
          title: "Nos autres émissions",
          description: textToDoc(
            "Retrouvez les programmes audiovisuels produits et présentés par SCOM, leurs épisodes et leurs temps forts.",
          ),
          image: fallbackMedia(
            "/images/table-with-content-creator-stuff-camera-microphone-tripod-headphones-working-from-home.jpg",
          ),
          document: null,
          youtubeLink: null,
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
