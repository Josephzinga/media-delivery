// prisma/seed.ts : remplit la table Service avec les 8 domaines d'expertise de SCOM.
// Les listes de prestations sont reprises mot pour mot de la plaquette. Les textes
// (tagline, summary, body) sont rédigés à partir de la plaquette et du cahier des
// charges, sans chiffre ni référence inventés : à faire valider par SCOM.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/client.js';
// Adapte ce chemin à l'`output` du générateur dans ton schema.prisma (Prisma 7).

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Texte riche au format Tiptap : un paragraphe par chaîne.
const doc = (...paragraphs: string[]) => ({
  type: 'doc',
  content: paragraphs.map((text) => ({
    type: 'paragraph',
    content: [{ type: 'text', text }],
  })),
});

const services = [
  {
    slug: 'communication-institutionnelle',
    title: 'Communication institutionnelle',
    tagline: 'Une image claire et crédible pour votre organisation',
    summary:
      'Stratégie, contenus, supports et identité visuelle : SCOM construit et protège l’image des entreprises, institutions et ONG à Bamako.',
    body: doc(
      'Pour une entreprise, une institution ou une ONG, la façon dont on est perçu compte autant que ce que l’on fait. Nous aidons les organisations à définir ce qu’elles veulent dire, à qui, et à le dire de façon cohérente sur tous leurs supports.',
      'Nous intervenons de la stratégie à la réalisation : plan de communication, rédaction des contenus, conception des supports, identité visuelle et charte graphique, puis suivi de l’image et de la réputation dans la durée.',
    ),
    offerings: [
      'L’élaboration de stratégies et plans de communication',
      'La rédaction de contenus institutionnels',
      'La conception de supports de communication',
      'Le développement d’identités visuelles et de chartes graphiques',
      'La gestion de l’image et de la réputation',
    ],
  },
  {
    slug: 'communication-digitale',
    title: 'Communication digitale',
    tagline: 'Soyez visible là où vos publics passent leur temps',
    summary:
      'Sites web, applications mobiles, réseaux sociaux et campagnes en ligne pour accroître la visibilité et l’engagement de vos audiences.',
    body: doc(
      'Vos clients, partenaires et bénéficiaires vous cherchent de plus en plus sur leur téléphone. Nous construisons des stratégies numériques pour que votre structure y soit visible, lisible et active.',
      'Nous créons ou refondons votre site web, développons des applications mobiles, animons vos réseaux sociaux et produisons les contenus et les campagnes en ligne qui font vivre votre audience.',
    ),
    offerings: [
      'Création et refonte de sites web',
      'Développement d’applications mobiles',
      'Gestion et animation des réseaux sociaux',
      'Création de contenus digitaux et campagnes en ligne',
    ],
  },
  {
    slug: 'management-culturel-artistique',
    title: 'Management culturel artistique',
    tagline: 'Un accompagnement de carrière pour les artistes',
    summary:
      'Direction artistique, management, conseil stratégique, image et promotion de projets : SCOM accompagne les artistes dans leur carrière.',
    body: doc(
      'Une carrière artistique demande du talent, mais aussi de la structure : une direction, une image maîtrisée, des projets bien promus. Nous accompagnons les artistes sur ces aspects pour qu’ils puissent se concentrer sur leur création.',
      'Nous assurons la direction artistique, le management et le conseil stratégique, la gestion de l’image et de la communication, ainsi que la promotion de projets artistiques et culturels.',
    ),
    offerings: [
      'La direction artistique',
      'Le management et le conseil stratégique',
      'La gestion de l’image et de la communication',
      'La promotion de projets artistiques et culturels',
    ],
  },
  {
    slug: 'produits-phonographiques',
    title: 'Vente et distribution de produits phonographiques',
    tagline:
      'Faire écouter votre musique, sur les plateformes physiques et numériques',
    summary:
      'Distribution digitale, gestion des revenus et des métadonnées, droits phonographiques et marketing musical pour les artistes.',
    body: doc(
      'Sortir une œuvre musicale ne suffit pas : encore faut-il qu’elle soit disponible, correctement référencée et rémunérée. Nous assurons la commercialisation et la diffusion des œuvres sur les plateformes physiques et numériques.',
      'Nous nous occupons de la distribution digitale, du suivi des revenus et des métadonnées, de l’accompagnement sur les droits phonographiques, et de la promotion de chaque sortie.',
    ),
    offerings: [
      'Distribution digitale',
      'Gestion des revenus et des métadonnées',
      'Accompagnement en droits phonographiques',
      'Promotion et marketing musical',
    ],
  },
  {
    slug: 'promotion-de-marques',
    title: 'Promotion de marques',
    tagline: 'Donner à votre marque de la présence et de l’influence',
    summary:
      'Campagnes de visibilité, animation de communautés, relation client digitale et fidélisation : SCOM développe la présence des marques.',
    body: doc(
      'Une marque existe par la place qu’elle prend dans l’esprit de ses clients. Nous aidons les marques à développer leur présence et leur influence, du lancement jusqu’à la fidélisation.',
      'Nous concevons des campagnes de visibilité, animons les communautés autour de la marque, digitalisons la relation avec les clients et mettons en place des actions pour fidéliser les consommateurs.',
    ),
    offerings: [
      'Des campagnes de visibilité',
      'L’engagement des communautés',
      'La digitalisation de la relation client',
      'La fidélisation des consommateurs',
    ],
  },
  {
    slug: 'consulting-strategie-communication',
    title: 'Consulting et stratégie de communication',
    tagline: 'Un cap clair avant de communiquer',
    summary:
      'Positionnement, image de marque, stratégie de communication, planification et suivi des campagnes promotionnelles.',
    body: doc(
      'Avant de produire des contenus, il faut savoir où l’on va. Nous conseillons nos clients pour définir leur positionnement et construire une image de marque cohérente.',
      'Nous élaborons la stratégie de communication, planifions les campagnes promotionnelles et en assurons le suivi, afin que chaque action serve un objectif précis.',
    ),
    offerings: [
      'Le positionnement et l’image de marque',
      'L’élaboration de stratégies de communication',
      'La planification et le suivi des campagnes promotionnelles',
    ],
  },
  {
    slug: 'production-audiovisuelle',
    title: 'Production audiovisuelle',
    tagline:
      'Des contenus vidéo et photo professionnels, pour tous les supports',
    summary:
      'Spots publicitaires, films institutionnels, reportages, interviews, photos et couverture d’événements avec un matériel professionnel.',
    body: doc(
      'L’image et le son sont souvent le premier contact avec votre public. Nous produisons des contenus professionnels, adaptés à tous les supports, avec un matériel audiovisuel professionnel.',
      'Spots publicitaires, films institutionnels, reportages et interviews, photos et vidéos promotionnelles, couverture médiatique d’événements : nous prenons en charge vos projets du tournage au montage.',
    ),
    offerings: [
      'Spots publicitaires',
      'Films institutionnels',
      'Reportages et interviews',
      'Photos et vidéos promotionnelles',
      'Couverture médiatique et événementielle',
    ],
  },
];

async function main() {
  for (const [i, s] of services.entries()) {
    const data = { ...s, sortOrder: i, status: 'DRAFT' as const };
    await prisma.service.upsert({
      where: { slug: s.slug },
      // `update: {}` : relancer le seed ne réécrit pas les textes modifiés depuis l'ERP.
      // Pour forcer la réécriture pendant le développement, remplace par `update: data`.
      update: {},
      create: data,
    });
  }
  console.log(`${services.length} domaines d’expertise en base.`);
}

main().finally(() => prisma.$disconnect());
const service = {
  slug: 'evenementiel',
  title: 'Événementiel',
  tagline: 'Des événements qui marquent, de la conception au jour J',
  summary:
    'Événements institutionnels, culturels et sportifs : conception, logistique, promotion et valorisation de vos manifestations.',
  body: doc(
    'Une conférence, un concert ou une manifestation sportive se joue en quelques heures, mais se prépare bien en amont. Nous concevons et organisons des événements à fort impact.',
    'Nous prenons en charge les événements institutionnels et professionnels, les manifestations culturelles et sportives, la gestion logistique et promotionnelle, et la valorisation des événements artistiques.',
  ),
  offerings: [
    'Événements institutionnels et professionnels',
    'Manifestations culturelles et sportives',
    'Gestion logistique et promotionnelle',
    'Valorisation et rentabilisation des événements artistiques',
  ],
};
