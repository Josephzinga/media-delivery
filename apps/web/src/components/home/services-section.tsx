"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { SectionHeading } from "../SectionHeading";
import { PublicService, PublicSettings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ServiceCard } from "../ServiceCard";
import { EmptyState } from "../EmptyState";
import ScrollReveal from "../ScrollReveal";

gsap.registerPlugin(ScrollTrigger);

export interface ServiceSectionProps {
  settings: PublicSettings;
  services: PublicService[] | null;
}
/**
 * Bento asymétrique : une grande carte, deux cartes larges, quatre cartes
 * compactes et une bande finale pleine largeur. `grid-flow-row-dense` comble
 * les trous quand le nombre de services ne tombe pas juste.
 */
const bentoLayouts: {
  className: string;
  variant: "featured" | "default" | "compact";
}[] = [
  {
    className: "col-span-2 row-span-2 md:col-span-2 md:row-span-2",
    variant: "featured",
  },
  {
    className: "col-span-2 row-span-1 md:col-span-2",
    variant: "default",
  },
  {
    className: "col-span-1 row-span-1 md:row-span-2 md:col-span-2",
    variant: "default",
  },
  { className: "col-span-2 row-span-1", variant: "compact" },
  { className: "col-span-1 row-span-1", variant: "compact" },
  { className: "col-span-1 row-span-1 md:col-span-1", variant: "compact" },
  { className: "col-span-2 row-span-1 md:col-span-2", variant: "default" },
  { className: "col-span-2 row-span-1 md:col-span-4", variant: "default" },
];
export const ServicesSection = ({
  settings: s,
  services,
}: ServiceSectionProps) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = root.current?.querySelectorAll("[data-service-card]");

      if (!cards?.length) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      gsap.fromTo(
        cards,
        {
          y: 40,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.current,
            start: "top 75%",
            once: true,
          },
        },
      );
    },
    { scope: root, dependencies: [services?.length], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className="relative isolate w-full overflow-hidden bg-[#101B19] px-4 py-12 text-white md:py-20"
    >
      {/* Décoration du background */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[500px] w-[500px] rounded-full bg-green/10 blur-[120px]"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-48 -left-40 -z-10 h-[450px] w-[450px] rounded-full bg-yellow/5 blur-[120px]"
      />

      {/* Motif décoratif */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 2px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="mx-auto max-w-6xl">
        <SectionHeading
          variant="dark"
          eyebrow={s.home?.services?.eyebrow ?? "Notre savoir-faire"}
          title={s.home?.services?.title ?? "Donner vie à vos ambitions"}
          description={
            s.home?.services?.description ??
            "De la stratégie à la réalisation, nous imaginons et déployons des solutions créatives pour construire votre image, valoriser vos projets et amplifier votre impact."
          }
          href="/services"
        />

        {services?.length ? (
          <ScrollReveal>
            <div className="grid grid-flow-row-dense grid-cols-2 auto-rows-[170px] gap-4 md:grid-cols-4 md:auto-rows-[180px]">
              {services.map((service, index) => {
                const layout = bentoLayouts[index % bentoLayouts.length];
                return (
                  <div
                    key={service.id}
                    className={cn("min-h-0", layout.className)}
                  >
                    <ServiceCard
                      service={service}
                      index={index}
                      fill
                      variant={layout.variant}
                    />
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        ) : (
          <EmptyState
            title="Nos expertises arrivent bientôt"
            hint="Nos différents domaines d'intervention seront bientôt disponibles. Revenez découvrir notre savoir-faire."
          />
        )}

        {/* Signature de section */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-white/50">
            Des idées ambitieuses, une vision créative et des réalisations
            pensées pour faire la différence.
          </p>

          <a
            href="/contact"
            className="inline-flex w-fit items-center gap-2 text-sm font-bold uppercase tracking-wide text-yellow transition-colors hover:text-white"
          >
            Parlons de votre projet
            <span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </section>
  );
};
