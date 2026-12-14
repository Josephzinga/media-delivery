import type { Metadata } from "next";
import { apiGet } from "@/lib/api";
import type { PublicService } from "@/lib/types";
import { ServiceCard } from "@/components/ServiceCard";
import { EmptyState } from "@/components/EmptyState";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Nos domaines d’expertise",
  description:
    "Communication institutionnelle, digitale, management culturel et artistique, distribution phonographique, promotion de marques, consulting, production audiovisuelle, événementiel.",
};

export default async function ServicesPage() {
  const services = await apiGet<PublicService[]>("/public/services", [
    "services",
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-25">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">
        Domaines d’expertise
      </p>
      <h1 className="mb-4 font-display text-3xl font-black uppercase md:text-4xl">
        Nos domaines d’expertise
      </h1>
      <p className="mb-10 max-w-2xl text-green">
        Huit expertises complémentaires pour couvrir l’ensemble de vos besoins
        en communication et production multimédia.
      </p>
      {services && services.length > 0 ? (
        <ScrollReveal className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {services.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </ScrollReveal>
      ) : (
        <EmptyState title="Domaines en cours de publication" />
      )}
    </div>
  );
}
