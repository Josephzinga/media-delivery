import type { PublicService } from "./types";

const toDoc = (text: string) => ({
  type: "doc",
  content: text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({
      type: "paragraph",
      content: [{ type: "text", text: line }],
    })),
});

const PRESENTATION =
  "SCOM accompagne les entreprises, institutions, ONG, artistes et organisations dans la conception, la production et la diffusion de solutions de communication créatives et performantes. Notre équipe associe stratégie, créativité et maîtrise technique pour renforcer la visibilité et l’impact de chaque projet.";

type FallbackEntry = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  offerings: string[];
};

const ENTRIES: FallbackEntry[] = [
  {
    slug: "communication-institutionnelle",
    title: "Communication institutionnelle",
    tagline: "Faire rayonner votre institution avec clarté et crédibilité.",
    summary:
      "Stratégies et plans de communication, rédaction de contenus, conception de supports, identités visuelles et gestion de réputation.",
    offerings: [
      "Plan de communication",
      "Identité visuelle",
      "Rédaction institutionnelle",
      "Gestion de réputation",
    ],
  },
  {
    slug: "communication-digitale",
    title: "Communication digitale",
    tagline: "Connecter votre marque à votre communauté.",
    summary:
      "Création et refonte de sites web, développement d'applications mobiles, gestion des réseaux sociaux et campagnes en ligne.",
    offerings: [
      "Sites web & applications",
      "Gestion des réseaux sociaux",
      "Campagnes digitales",
      "Analytics & reporting",
    ],
  },
  {
    slug: "management-culturel-artistique",
    title: "Management culturel et artistique",
    tagline: "Donner une voix et une image aux projets culturels.",
    summary:
      "Direction artistique, management, conseil stratégique, gestion de l'image et promotion de projets artistiques et culturels.",
    offerings: [
      "Direction artistique",
      "Management de projets",
      "Promotion culturelle",
      "Conseil en image",
    ],
  },
  {
    slug: "vente-distribution-phonographique",
    title: "Vente et distribution phonographique",
    tagline: "Faire voyager votre musique sur toutes les plateformes.",
    summary:
      "Distribution digitale, gestion des revenus et métadonnées, accompagnement en droits phonographiques, promotion et marketing musical.",
    offerings: [
      "Distribution digitale",
      "Gestion des droits",
      "Promotion musicale",
      "Suivi des revenus",
    ],
  },
  {
    slug: "promotion-de-marques",
    title: "Promotion de marques",
    tagline: "Transformer la visibilité en engagement durable.",
    summary:
      "Campagnes de visibilité, engagement des communautés, digitalisation de la relation client et fidélisation des consommateurs.",
    offerings: [
      "Campagnes de marque",
      "Activation communautaire",
      "Relation client",
      "Fidélisation",
    ],
  },
  {
    slug: "consulting-strategie",
    title: "Consulting et stratégie de communication",
    tagline: "Clarifier votre positionnement avant d'agir.",
    summary:
      "Positionnement et image de marque, élaboration de stratégies et planification de campagnes promotionnelles.",
    offerings: [
      "Audit de communication",
      "Positionnement de marque",
      "Stratégie éditoriale",
      "Planification de campagnes",
    ],
  },
  {
    slug: "production-audiovisuelle",
    title: "Production audiovisuelle",
    tagline: "Des images qui racontent et qui marquent.",
    summary:
      "Spots publicitaires, films institutionnels, reportages, interviews, photos, vidéos promotionnelles et couverture médiatique.",
    offerings: [
      "Films institutionnels",
      "Spots publicitaires",
      "Photo & reportage",
      "Couverture médiatique",
    ],
  },
  {
    slug: "evenementiel",
    title: "Événementiel",
    tagline: "Créer des moments qui rassemblent et qui restent.",
    summary:
      "Conception et organisation d'événements institutionnels, professionnels, culturels et sportifs, avec gestion logistique et promotionnelle.",
    offerings: [
      "Conception d’événements",
      "Logistique & production",
      "Promotion événementielle",
      "Couverture média",
    ],
  },
  {
    slug: "conception-graphique-impression",
    title: "Conception graphique et impression",
    tagline: "Votre identité prend forme. Votre marque se remarque.",
    summary:
      "Création et impression de supports personnalisés : affiches, flyers, textiles, kakémonos, cartes de visite et formats sur mesure.",
    offerings: [
      "Affiches & flyers",
      "Textile personnalisé",
      "Kakémonos",
      "Papeterie & objets",
    ],
  },
];

/** Contenus de repli : le site reste complet même si l'API est indisponible. */
export const FALLBACK_SERVICES: PublicService[] = ENTRIES.map((entry, index) => ({
  id: `fallback-${entry.slug}`,
  slug: entry.slug,
  title: entry.title,
  tagline: entry.tagline,
  summary: toDoc(entry.summary),
  body: toDoc(`${PRESENTATION}\n\n${entry.summary}`),
  offerings: entry.offerings,
  cover: null,
  sortOrder: index,
}));

export function getServiceFallback(slug: string): PublicService {
  return (
    FALLBACK_SERVICES.find((service) => service.slug === slug) ??
    FALLBACK_SERVICES[0]
  );
}
