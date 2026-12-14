import { apiGet } from "@/lib/api";
import type {
  PublicArticle,
  PublicPage,
  PublicRealisation,
  PublicService,
  PublicSettings,
  PublicTender,
} from "@/lib/types";
import { DEFAULT_PAGES, DEFAULT_SETTINGS } from "@/lib/defaults";
import { ServiceCard } from "@/components/ServiceCard";
import { RealisationCard } from "@/components/RealisationCard";
import { TenderCard } from "@/components/TenderCard";
import { ArticleCard } from "@/components/ArticleCard";
import { SectionHeading } from "@/components/SectionHeading";
import { EmptyState } from "@/components/EmptyState";
import { Hero } from "@/components/Hero";
import { ScrollReveal } from "@/components/ScrollReveal";
import CtaSection from "@/components/CtaSection";
import { TiltCard } from "@/components/tilt-card";
import { SupportsSection } from "@/components/home/supports-section";
import { EmissionsSection } from "@/components/home/emissions-section";
import { MagazineSection } from "@/components/home/magazine-section";

export default async function HomePage() {
  const [settings, services, realisations, tenders, articles, pages] =
    await Promise.all([
      apiGet<PublicSettings>("/public/settings"),
      apiGet<PublicService[]>("/public/services", ["services"]),
      apiGet<PublicRealisation[]>(
        "/public/realisations?featured=true&limit=3",
        ["realisations"],
      ),
      apiGet<PublicTender[]>("/public/tenders?open=true&limit=3", ["tenders"]),
      apiGet<PublicArticle[]>("/public/articles?limit=3", ["articles"]),
      apiGet<PublicPage[]>("/public/pages", ["pages"]),
    ]);

  const s = settings ?? DEFAULT_SETTINGS;
  const findPage = (slug: string) =>
    pages?.find((item) => item.slug === slug) ??
    DEFAULT_PAGES.find((item) => item.slug === slug) ??
    null;

  return (
    <>
      {/* HERO */}
      <Hero
        settings={s}
        realisations={realisations}
        articles={articles}
        tenders={tenders}
      />

      {/* SERVICES */}
      <section className=" px-4 py-14 bg-green-100 w-full">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow={s.home?.services?.eyebrow ?? "Ce que nous faisons"}
            title={s.home?.services?.title ?? "Nos domaines d'expertise"}
            description={s.home?.services?.description}
            href="/services"
          />
          {services && services.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
              {services.map((service, i) => (
                <ServiceCard key={service.id} service={service} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Domaines en cours de publication"
              hint="Les huit domaines d'expertise de SCOM seront affichés ici dès leur publication depuis l'ERP."
            />
          )}
        </div>
      </section>

      {/* SUPPORTS — design graphique et impression */}
      <SupportsSection page={findPage("supports")} />

      {/* ÉMISSIONS — productions audiovisuelles */}
      <EmissionsSection page={findPage("emissions")} />

      {/* MAGAZINE — publications */}
      <MagazineSection page={findPage("magazine")} />

      {/* RÉALISATIONS */}
      <section className="bg-green-light/50 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow={s.home?.realisations?.eyebrow ?? "Portfolio"}
            title={s.home?.realisations?.title ?? "Nos dernières réalisations"}
            description={s.home?.realisations?.description}
            href="/realisations"
          />
          {realisations && realisations.length > 0 ? (
            <ScrollReveal className="grid gap-4 md:grid-cols-3">
              {realisations.map((r) => (
                <RealisationCard key={r.id} realisation={r} />
              ))}
            </ScrollReveal>
          ) : (
            <EmptyState
              title="Portfolio bientôt disponible"
              hint="Nos projets livrés seront publiés ici (photos, vidéos, descriptions)."
            />
          )}
        </div>
      </section>

      {/* APPELS D'OFFRES */}
      <section className="mx-auto bg-green-200 px-8 py-10 sm:py-14">
        <SectionHeading
          eyebrow={s.home?.tenders?.eyebrow ?? "Opportunités"}
          title={s.home?.tenders?.title ?? "Appels d'offres ouverts"}
          description={s.home?.tenders?.description}
          href="/appels-d-offres"
        />
        {tenders && tenders.length > 0 ? (
          <ScrollReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tenders.map((t) => (
              <TiltCard key={t.id} wrapperClassName="min-w-0">
                <TenderCard tender={t} />
              </TiltCard>
            ))}
          </ScrollReveal>
        ) : (
          <EmptyState title="Aucun appel d'offres ouvert pour le moment" />
        )}
      </section>

      {/* ACTUALITÉS */}
      <section className="bg-green-light/50 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow={s.home?.articles?.eyebrow ?? "Blog"}
            title={s.home?.articles?.title ?? "Actualités"}
            description={s.home?.articles?.description}
            href="/actualites"
          />
          {articles && articles.length > 0 ? (
            <ScrollReveal className="grid gap-4 md:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </ScrollReveal>
          ) : (
            <EmptyState title="Aucune actualité publiée pour le moment" />
          )}
        </div>
      </section>

      {/* CTA */}
      <CtaSection
        title={s.home?.cta?.title ?? "Un projet ? Parlons-en."}
        description={
          s.home?.cta?.description ??
          "Devis gratuit — réponse rapide par téléphone, WhatsApp ou email."
        }
      />
    </>
  );
}
