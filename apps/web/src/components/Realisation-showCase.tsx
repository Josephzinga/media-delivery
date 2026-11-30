"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { PublicRealisation } from "@/lib/types";
import { CoverImage } from "./CoverImage";
import { formatDateFR } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Défilement horizontal piloté par le scroll vertical (section épinglée).
 * - Desktop sans "reduce motion" : la section reste fixe, le ruban défile, les photos
 *   bougent en parallaxe dans leur cadre, les titres apparaissent au passage.
 * - Mobile ou "reduce motion" : simple carrousel horizontal natif (snap), sans GSAP.
 */
export function RealisationsShowcase({
  realisations,
}: {
  realisations: PublicRealisation[];
}) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const el = track.current!;
          gsap.set(el, {
            overflow: "visible",
            width: "max-content",
            scrollSnapType: "none",
          });

          const distance = () => el.scrollWidth - window.innerWidth;
          if (distance() <= 0) return; // peu de projets : rien à faire défiler

          const tween = gsap.to(el, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              pin: true,
              scrub: 0.6,
              start: "top top",
              end: () => `+=${distance()}`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });

          // Barre de progression.
          gsap.fromTo(
            bar.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: () => `+=${distance()}`,
                scrub: true,
              },
            },
          );

          const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", el);
          panels.forEach((panel) => {
            // Parallaxe : la photo glisse en sens inverse du ruban.
            gsap.fromTo(
              panel.querySelector("[data-parallax]"),
              { xPercent: -8 },
              {
                xPercent: 8,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: tween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
            // Apparition du bloc titre quand le panneau entre à l'écran.
            gsap.from(panel.querySelector("[data-reveal]"), {
              y: 48,
              opacity: 0,
              duration: 0.7,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: tween,
                start: "left 85%",
                toggleActions: "play none none reverse",
              },
            });
          });

          // Clavier : donner le focus à un projet hors écran fait défiler jusqu'à lui.
          const st = tween.scrollTrigger!;
          const onFocus = (e: Event) => {
            const x = Math.min(
              (e.currentTarget as HTMLElement).offsetLeft,
              distance(),
            );
            window.scrollTo({
              top: st.start + (x / distance()) * (st.end - st.start),
            });
          };
          panels.forEach((p) => p.addEventListener("focus", onFocus));
          return () =>
            panels.forEach((p) => p.removeEventListener("focus", onFocus));
        },
      );
    },
    { scope: root, dependencies: [realisations.length] },
  );

  return (
    <section
      ref={root}
      aria-labelledby="realisations-title"
      className="relative overflow-clip bg-ink py-14 text-white md:flex md:h-svh md:flex-col md:justify-center md:py-0"
    >
      <div className="mx-auto mb-8 flex w-full max-w-6xl items-end justify-between gap-4 px-4">
        <h2
          id="realisations-title"
          className="font-display text-3xl font-black uppercase leading-none md:text-5xl"
        >
          Nos dernières réalisations
        </h2>
        <Link
          href="/realisations"
          className="shrink-0 text-sm font-bold uppercase text-yellow underline-offset-4 hover:underline"
        >
          Tout voir
        </Link>
      </div>

      <div
        ref={track}
        className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 md:gap-8 md:px-[max(1rem,calc((100vw-72rem)/2+1rem))] md:pr-[10vw]"
      >
        {realisations.map((r) => (
          <Link
            key={r.id}
            data-panel
            href={`/realisations/${r.slug}`}
            className="group block w-[85vw] shrink-0 snap-center outline-none focus-visible:ring-4 focus-visible:ring-yellow md:w-[58vw] md:max-w-4xl"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-white/5">
              {/* 120 % de large : la marge sert à la parallaxe. */}
              <div
                data-parallax
                className="absolute inset-y-0 -left-[10%] w-[120%]"
              >
                <CoverImage
                  media={r.cover}
                  alt={r.title}
                  className="h-full w-full"
                />
              </div>
              {r.serviceTitle && (
                <span className="absolute left-4 top-4 bg-yellow px-3 py-1 text-xs font-extrabold uppercase text-ink">
                  {r.serviceTitle}
                </span>
              )}
            </div>
            <div
              data-reveal
              className="relative z-10 -mt-10 ml-5 max-w-[92%] bg-ink p-5 md:-mt-16 md:ml-10 md:max-w-[78%] md:p-6"
            >
              <h3 className="font-display text-2xl font-black uppercase leading-tight transition-colors group-hover:text-yellow md:text-4xl">
                {r.title}
              </h3>
              {r.summary && (
                <p className="mt-2 line-clamp-2 text-sm text-white/70">
                  {r.summary}
                </p>
              )}
              {r.completedOn && (
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-yellow">
                  Livrée le {formatDateFR(r.completedOn)}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      <div
        aria-hidden
        className="mx-auto mt-8 hidden h-1 w-full max-w-6xl bg-white/15 px-4 md:block"
      >
        <div ref={bar} className="h-full origin-left bg-yellow" />
      </div>
    </section>
  );
}
