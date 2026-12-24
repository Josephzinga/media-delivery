import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { PublicService } from "@/lib/types";
import { FALLBACK_SERVICES, getServiceFallback } from "@/lib/service-fallback";
import { richTextToText } from "@/lib/utils";
import { RichText } from "@/components/RichText";
import { ServiceHero } from "@/components/ServiceHero";
import CtaSection from "@/components/CtaSection";

export const dynamicParams = true;

export async function generateStaticParams() {
  const services = await apiGet<PublicService[]>("/public/services", [
    "services",
  ]);
  return (services ?? FALLBACK_SERVICES).map((s) => ({ slug: s.slug }));
}

async function getService(slug: string) {
  return apiGet<PublicService>(`/public/services/${slug}`, ["services"]);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return {
    title: service.title,
    description:
      richTextToText(service.summary) || service.tagline || undefined,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, allServices] = await Promise.all([
    getService(slug),
    apiGet<PublicService[]>("/public/services", ["services"]),
  ]);

  const fallback = getServiceFallback(slug);
  const current: PublicService = service
    ? {
        ...service,
        tagline: service.tagline ?? fallback.tagline,
        summary: service.summary ?? fallback.summary,
        body: service.body ?? fallback.body,
        offerings: service.offerings?.length
          ? service.offerings
          : fallback.offerings,
      }
    : fallback;

  const list = allServices?.length ? allServices : FALLBACK_SERVICES;
  const index = Math.max(
    list.findIndex((s) => s.slug === current.slug),
    0,
  );

  return (
    <div className="h-full">
      <ServiceHero service={current} index={index} />

      {/* Fil d'Ariane */}
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <nav
          aria-label="Fil d’Ariane"
          className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-800"
        >
          <Link href="/" className=" hover:text-green">
            Accueil
          </Link>
          <span aria-hidden>/</span>
          <Link href="/services" className=" hover:text-green">
            Services
          </Link>
          <span aria-hidden>/</span>
          <span className="text-green">{current.title}</span>
        </nav>
      </div>

      {/* Résumé */}
      <section className="py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="border-l-4 border-yellow bg-green-light/50 p-6 md:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">
              En bref
            </p>
            <div className="mt-3 max-w-4xl text-base leading-relaxed text-ink/85 md:text-lg">
              <RichText body={current.summary} />
            </div>
          </div>
        </div>
      </section>

      {/* Présentation + prestations */}
      <section className="bg-white py-12">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">
              Notre expertise
            </p>
            <h2 className="mt-2 font-montserrat! text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
              Présentation
            </h2>
            <div className="mt-6 max-w-3xl text-base leading-relaxed text-ink/80">
              <RichText body={current.body} />
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            {current.offerings.length > 0 ? (
              <div className="bg-green-light/50 p-6">
                <h2 className="font-display text-lg font-extrabold uppercase text-green">
                  Nos prestations
                </h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {current.offerings.map((offering) => (
                    <li
                      key={offering}
                      className="flex items-start gap-2.5 text-sm font-medium text-ink/80"
                    >
                      <span
                        aria-hidden
                        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-yellow text-xs font-black text-ink"
                      >
                        <Check className="size-3" />
                      </span>
                      {offering}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/devis?service=${current.slug}`}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-green px-5 py-3 text-sm font-bold uppercase text-white transition-colors hover:bg-green-dark"
                >
                  Demander un devis
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </Link>
              </div>
            ) : null}

            <nav
              className="border border-green-light p-6"
              aria-label="Autres domaines"
            >
              <h2 className="font-display text-sm font-extrabold uppercase text-green">
                Autres domaines
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {list
                  .filter((s) => s.slug !== current.slug)
                  .map((s) => (
                    <li key={s.id}>
                      <Link
                        href={`/services/${s.slug}`}
                        className="text-sm font-semibold text-ink/70 underline-offset-4 hover:text-green hover:underline"
                      >
                        {s.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>

      <CtaSection
        title="Un projet en tête ?"
        description="Parlons de votre besoin et construisons ensemble une solution à votre image."
      />
    </div>
  );
}
