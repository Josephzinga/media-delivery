import { PublicRealisation, PublicSettings } from "@/lib/types";
import { SectionHeading } from "../SectionHeading";
import ScrollReveal from "../ScrollReveal";
import { RealisationCard } from "../RealisationCard";
import { EmptyState } from "../EmptyState";

export interface RealisationsSectionProps {
  settings: PublicSettings;
  realisations: PublicRealisation[] | null;
}

export function RealisationSection({
  settings: s,
  realisations,
}: RealisationsSectionProps) {
  return (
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
  );
}
