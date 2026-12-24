import type { Metadata } from "next";
import { Check } from "lucide-react";
import { apiGet } from "@/lib/api";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import type { PublicTeamMember } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { RichText } from "@/components/RichText";
import { CoverImage } from "@/components/CoverImage";
import { EmptyState } from "@/components/EmptyState";
import CtaSection from "@/components/CtaSection";

export const metadata: Metadata = {
  title: "Qui sommes-nous ?",
  description:
    "SCOM est une agence de communication et de production multimédia basée à Bamako, spécialisée dans la communication institutionnelle, digitale, culturelle et sportive.",
};

export default async function AboutPage() {
  const [team, settings] = await Promise.all([
    apiGet<PublicTeamMember[]>("/public/team", ["team"]),
    apiGet<typeof DEFAULT_SETTINGS>("/public/settings"),
  ]);

  const s = settings ?? DEFAULT_SETTINGS;
  const whyUs = s.whyUs?.length ? s.whyUs : (DEFAULT_SETTINGS.whyUs ?? []);
  const about = s.about ?? DEFAULT_SETTINGS.about;
  const values = s.aboutDetails?.values ?? [];
  const keyFigures = s.aboutDetails?.keyFigures ?? [];
  const teamPhotos = s.aboutDetails?.team ?? [];

  return (
    <div>
      {/* Bandeau d'en-tête */}
      <section className="hero-under-nav bg-gradient-to-br from-green to-green-dark py-16 text-white md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-yellow">
            À propos
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-black uppercase leading-tight md:text-6xl">
            Une agence, plusieurs expertises, un même objectif.
          </h1>
          {s.shortPresentation ? (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">
              {s.shortPresentation}
            </p>
          ) : null}
        </div>
      </section>

      {/* Présentation + Pourquoi choisir SCOM */}
      <section className="py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">
              Qui sommes-nous ?
            </p>
            <h2 className="mt-2 font-display text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
              Au cœur de votre visibilité
            </h2>
            <div className="mt-6 max-w-3xl border-l-4 border-yellow pl-6 text-base leading-relaxed text-ink/80">
              <RichText body={about} />
            </div>
          </div>

          <aside className="bg-green-light/50 p-6 md:p-8">
            <h2 className="font-display text-lg font-extrabold uppercase text-green">
              Pourquoi choisir SCOM ?
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {whyUs.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm font-medium text-ink/80"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-yellow text-ink"
                  >
                    <Check className="size-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* Chiffres clés */}
      {keyFigures.length > 0 ? (
        <section className="bg-ink py-12 text-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
            {keyFigures.map((figure, index) => (
              <div
                key={`${figure.value}-${index}`}
                className="border-l-2 border-yellow pl-4"
              >
                <p className="font-display text-3xl font-black text-yellow md:text-4xl">
                  {figure.value}
                </p>
                <p className="mt-1 text-sm text-white/70">{figure.label}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Nos valeurs */}
      {values.length > 0 ? (
        <section className="bg-green-light/50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading eyebrow="Notre ADN" title="Nos valeurs" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {values.map((value, index) => (
                <article
                  key={`${value.title}-${index}`}
                  className="bg-white p-6"
                >
                  <span className="font-display text-2xl font-black text-yellow">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-extrabold uppercase text-green">
                    {value.title}
                  </h3>
                  {value.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-ink/75">
                      {value.description}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Photos de l'équipe (CMS) */}
      {teamPhotos.length > 0 ? (
        <section className="py-14">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading title="L’équipe en images" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamPhotos.map((item, index) => (
                <figure
                  key={index}
                  className="overflow-hidden border border-green-light bg-white"
                >
                  {item.photo ? (
                    <CoverImage
                      media={item.photo}
                      alt={item.photo.alt ?? "Photo de l’équipe SCOM"}
                      className="aspect-[4/3] w-full"
                    />
                  ) : null}
                  {item.description ? (
                    <figcaption className="p-4 text-sm leading-relaxed text-ink/75">
                      {item.description}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Membres de l'équipe */}
      <section
        className={
          teamPhotos.length > 0 ? "bg-white py-14" : "bg-green-light/50 py-14"
        }
      >
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="Notre équipe" />
          {team && team.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((member) => (
                <div
                  key={member.name}
                  className="overflow-hidden border border-green-light bg-white"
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
                    {member.bio ? (
                      <p className="mt-2 text-xs text-muted">{member.bio}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Équipe en cours de présentation" />
          )}
        </div>
      </section>

      <CtaSection
        title="Travaillons ensemble"
        description="Vous avez un projet de communication ? Notre équipe est à votre écoute."
      />
    </div>
  );
}
