import Link from "next/link";
import { apiGet } from "@/lib/api";
import type {
  PublicArticle,
  PublicRealisation,
  PublicService,
  PublicSettings,
  PublicTender,
} from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { ServiceCard } from "@/components/ServiceCard";
import { RealisationCard } from "@/components/RealisationCard";
import { TenderCard } from "@/components/TenderCard";
import { ArticleCard } from "@/components/ArticleCard";
import { SectionHeading } from "@/components/SectionHeading";
import { EmptyState } from "@/components/EmptyState";
import { Hero } from "@/components/Hero";

export default async function HomePage() {
  const [settings, services, realisations, tenders, articles] =
    await Promise.all([
      apiGet<PublicSettings>("/public/settings", ["settings"], 3600),
      apiGet<PublicService[]>("/public/services", ["services"]),
      apiGet<PublicRealisation[]>(
        "/public/realisations?featured=true&limit=3",
        ["realisations"],
      ),
      apiGet<PublicTender[]>("/public/tenders?open=true&limit=3", ["tenders"]),
      apiGet<PublicArticle[]>("/public/articles?limit=3", ["articles"]),
    ]);
  const s = settings ?? DEFAULT_SETTINGS;

  return (
    <>
      {/* HERO */}
      <Hero settings={s} />

      {/* SERVICES */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading
          eyebrow="Ce que nous faisons"
          title="Nos domaines d'expertise"
          href="/services"
        />
        {services && services.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
      </section>

      {/* RÉALISATIONS */}
      <section className="bg-green-light/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Portfolio"
            title="Nos dernières réalisations"
            href="/realisations"
          />
          {realisations && realisations.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-3">
              {realisations.map((r) => (
                <RealisationCard key={r.id} realisation={r} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Portfolio bientôt disponible"
              hint="Nos projets livrés seront publiés ici (photos, vidéos, descriptions)."
            />
          )}
        </div>
      </section>

      {/* APPELS D'OFFRES */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading
          eyebrow="Opportunités"
          title="Appels d'offres ouverts"
          href="/appels-d-offres"
        />
        {tenders && tenders.length > 0 ? (
          <div className="space-y-3">
            {tenders.map((t) => (
              <TenderCard key={t.id} tender={t} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucun appel d'offres ouvert pour le moment" />
        )}
      </section>

      {/* ACTUALITÉS */}
      <section className="bg-green-light/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Blog"
            title="Actualités"
            href="/actualites"
          />
          {articles && articles.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          ) : (
            <EmptyState title="Aucune actualité publiée pour le moment" />
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-yellow">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-display text-2xl font-black uppercase">
              Un projet ? Parlons-en.
            </h2>
            <p className="mt-1 text-sm font-medium text-ink/80">
              Devis gratuit — réponse rapide par téléphone, WhatsApp ou email.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/devis"
              className="rounded bg-ink px-6 py-3 font-bold uppercase text-white"
            >
              Demander un devis
            </Link>
            <Link
              href="/contact"
              className="rounded border-2 border-ink px-6 py-3 font-bold uppercase text-ink"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
