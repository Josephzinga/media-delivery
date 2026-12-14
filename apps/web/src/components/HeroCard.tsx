"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
// Adapte ces chemins à ton projet.
import { CoverImage } from "@/components/CoverImage";

gsap.registerPlugin(useGSAP);

export type HeroCardItem = {
  kind: "Réalisation" | "Appel d’offres" | "Actualité";
  title: string;
  meta?: string; // date, organisme, échéance...
  href: string;
  badge?: string; // ex. "Ouvert"
  cover?: React.ComponentProps<typeof CoverImage>["media"];
};

// Cascade : 0 = devant (en bas), 2 = au fond (en haut). Chaque carte laisse voir ~75 % de celle de derrière.
const SLOTS = [
  { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 3 },
  { x: 50, y: -120, scale: 0.95, opacity: 0.95, zIndex: 2 },
  { x: 0, y: -220, scale: 0.9, opacity: 0.85, zIndex: 1 },
];
const MONOGRAM = {
  Réalisation: "R",
  "Appel d’offres": "AO",
  Actualité: "A",
} as const;

/**
 * Entrée seule, comme la référence : les cartes arrivent du bord, celles du fond d'abord,
 * celle de devant en dernier, puis tout reste en place. Pas de boucle.
 * `delay` : à régler pour démarrer après le texte du hero (ta timeline atteint ~1,1 s).
 */
export function HeroCards({
  items,
  delay = 0.9,
  className = "",
}: {
  items: HeroCardItem[];
  delay?: number;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const cards = items.slice(0, 3);

  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-card]", root.current);
      const mm = gsap.matchMedia();

      // "Réduire les animations" : les cartes apparaissent directement, en place.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(els, { opacity: (i) => SLOTS[i].opacity });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        els.forEach((el, i) =>
          gsap.fromTo(
            el,
            { x: SLOTS[i].x + 280, rotate: 5, opacity: 0 },
            {
              x: SLOTS[i].x,
              rotate: 0,
              opacity: SLOTS[i].opacity,
              duration: 0.9,
              ease: "power3.out",
              delay: delay + (els.length - 1 - i) * 0.16, // le fond d'abord
            },
          ),
        );
      });
    },
    { scope: root, dependencies: [cards.length] },
  );

  return (
    // Masqué sous lg : sur mobile, le hero garde son texte seul.

    <div
      ref={root}
      className={`relative hidden w-full max-w-sm shrink-0 md:block ${className}`}
    >
      {cards.map((c, i) => (
        <div
          key={c.href}
          data-card
          className="absolute bottom-0 left-0 w-90"
          // Position de départ côté serveur ; l'opacité 0 évite un flash avant l'animation.
          style={{
            transform: `translate(${SLOTS[i].x}px, ${SLOTS[i].y}px) scale(${SLOTS[i].scale})`,
            opacity: 0,
            zIndex: SLOTS[i].zIndex,
          }}
        >
          <Link
            href={c.href}
            className="group border flex h-30 lg:h-45 overflow-hidden rounded-2xl bg-white text-ink shadow-2xl shadow-green-900 ring-1 ring-black/5 outline-none transition duration-300 hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-yellow"
          >
            {/* Petite image à gauche ; sans photo, un monogramme de la rubrique. */}
            <div className="relative w-28 shrink-0 overflow-hidden bg-green">
              {c.cover ? (
                <CoverImage media={c.cover} alt="" className="h-full w-full" />
              ) : (
                <span className="grid h-full place-items-center font-display text-2xl font-black text-yellow">
                  {MONOGRAM[c.kind]}
                </span>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center p-3">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-green">
                {c.kind}
                {c.badge && (
                  <span className="rounded-full bg-yellow px-2 py-0.5 text-ink">
                    {c.badge}
                  </span>
                )}
              </p>
              <h3 className="mt-1 line-clamp-2 font-display text-[13px] font-extrabold uppercase leading-snug group-hover:text-green">
                {c.title}
              </h3>
              {c.meta && (
                <p className="mt-1 truncate text-[11px] text-muted">{c.meta}</p>
              )}
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
}
