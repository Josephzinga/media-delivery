import type { Metadata } from "next";
import { apiGet } from "@/lib/api";
import type { PublicPage, PublicTeamMember } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { RichText } from "@/components/RichText";
import { CoverImage } from "@/components/CoverImage";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "Qui sommes-nous ?",
  description:
    "SCOM est une agence de communication et de production multimédia basée à Bamako, spécialisée dans la communication institutionnelle, digitale, culturelle et sportive.",
};

// Texte de présentation repris de la plaquette (fallback si la page n'est pas encore publiée)
const PRESENTATION_FALLBACK =
  "SCOM est une agence de communication et de production multimédia basée à Bamako, spécialisée dans la communication institutionnelle, digitale, culturelle et sportive, la promotion de marques, le conseil stratégique, l’événementiel, la production audiovisuelle ainsi que la vente et la distribution de produits phonographiques.";

const WHY = [
  "Une équipe jeune, dynamique et créative",
  "Une expertise multidisciplinaire en communication et production multimédia",
  "Une parfaite connaissance du marché malien et des standards internationaux",
  "Un matériel audiovisuel professionnel et adapté à tous types de projets",
  "Un accompagnement personnalisé et orienté résultats",
  "Le respect des délais et des engagements",
  "Des tarifs compétitifs et accessibles",
];

export default async function AboutPage() {
  const [page, team] = await Promise.all([
    apiGet<PublicPage>("/public/pages/a-propos", ["pages"]),
    apiGet<PublicTeamMember[]>("/public/team", ["team"]),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-25">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">
        À propos
      </p>
      <h1 className="mb-8 font-display text-3xl font-black uppercase md:text-4xl">
        Qui sommes-nous ?
      </h1>

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          {page?.body ? (
            <RichText body={page.body} />
          ) : (
            <p className="leading-relaxed text-ink/80">
              {PRESENTATION_FALLBACK}
            </p>
          )}
          <p className="mt-4 leading-relaxed text-ink/80">
            Nous accompagnons les entreprises, institutions, ONG, artistes,
            organisations et particuliers dans la conception, la production et
            la diffusion de contenus innovants et adaptés à leurs objectifs.
            Notre mission : renforcer la visibilité, la notoriété et l’impact de
            nos clients à travers des solutions de communication performantes et
            créatives.
          </p>
        </div>

        <div className="rounded-lg bg-green-light/50 p-6">
          <h2 className="mb-4 font-display text-xl font-extrabold uppercase text-green">
            Pourquoi choisir SCOM ?
          </h2>
          <ul className="space-y-3">
            {WHY.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm font-medium text-ink/80"
              >
                <span
                  aria-hidden
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-yellow text-xs font-black text-ink"
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-14">
        <SectionHeading title="Notre équipe" />
        {team && team.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <div
                key={member.name}
                className="overflow-hidden rounded-lg border border-green-light bg-white shadow-sm"
              >
                <CoverImage
                  media={member.photo}
                  alt={member.name}
                  className="aspect-square w-full"
                />
                <div className="p-4">
                  <p className="font-display text-sm font-extrabold uppercase">
                    {member.name}
                  </p>
                  <p className="text-sm text-green">{member.jobTitle}</p>
                  {member.bio && (
                    <p className="mt-2 text-xs text-muted">{member.bio}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Équipe en cours de présentation" />
        )}
      </section>
    </div>
  );
}
