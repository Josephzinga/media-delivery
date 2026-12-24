import type { Metadata } from "next";
import { apiGet } from "@/lib/api";
import type { PublicTender } from "@/lib/types";
import { TenderCard } from "@/components/TenderCard";
import { EmptyState } from "@/components/EmptyState";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Appels d’offres et appels à candidatures",
  description:
    "Consultez les appels d’offres, appels à candidatures et avis publiés par SCOM.",
};

export default async function TendersPage() {
  const tenders = await apiGet<PublicTender[]>("/public/tenders", ["tenders"]);
  const open = (tenders ?? []).filter((t) => t.isOpen);
  const closed = (tenders ?? []).filter((t) => !t.isOpen);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">
        Opportunités
      </p>
      <h1 className="mb-4 font-montserrat text-3xl font-black uppercase md:text-4xl">
        Appels d’offres & appels à candidatures
      </h1>
      <p className="mb-10 text-lg text-gray-800 max-w-2xl font-poppins">
        SCOM publie ici ses appels d’offres, appels à candidatures et avis. Les
        dossiers se téléchargent gratuitement ; les dates limites sont affichées
        pour chaque appel.
      </p>

      <h2 className="mb-4 font-display text-xl font-extrabold uppercase text-green">
        Appels ouverts
      </h2>
      {open.length > 0 ? (
        <ScrollReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {open.map((t) => (
            <TenderCard key={t.id} tender={t} />
          ))}
        </ScrollReveal>
      ) : (
        <EmptyState
          title="Aucun appel ouvert pour le moment"
          hint="Abonnez-vous à la newsletter pour être notifié des prochains appels."
        />
      )}

      {closed.length > 0 && (
        <>
          <h2 className="mb-4 mt-12 font-display text-xl font-extrabold uppercase text-muted">
            Appels clôturés
          </h2>
          <ScrollReveal className="grid gap-4 opacity-75 sm:grid-cols-2 lg:grid-cols-3">
            {closed.map((t) => (
              <TenderCard key={t.id} tender={t} />
            ))}
          </ScrollReveal>
        </>
      )}
    </div>
  );
}
