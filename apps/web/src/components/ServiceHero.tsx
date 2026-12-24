"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import type { PublicService } from "@/lib/types";
import { resolveServiceImage } from "@/lib/service-image";
import { PrimaryButton } from "./buttons/Primary-button";
import { OutlineButton } from "./buttons/OutlineButton";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** État initial des éléments "reveal" (avant animation GSAP). */
const REVEAL_STYLE = { opacity: 0, transform: "translateY(24px)" } as const;

/**
 * Hero de la page détail d'un service. Il reprend la mise en page et les
 * animations du Hero d'accueil (image en fondu, dégradé vert, titre mot à mot)
 * en utilisant la couverture du service — ou un visuel de repli.
 */
export function ServiceHero({
  service,
  index = 0,
}: {
  service: PublicService;
  index?: number;
}) {
  const root = useRef<HTMLElement>(null);
  const image = resolveServiceImage(service, index);
  const words = service.title.split(/\s+/).filter(Boolean);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return undefined;

    const select = (selector: string) =>
      Array.from(el.querySelectorAll(selector));
    const imageWrap = el.querySelector<HTMLElement>('[data-hero="image-wrap"]');
    const img = el.querySelector<HTMLImageElement>("img");
    const gradient = el.querySelector<HTMLElement>('[data-hero="gradient"]');
    if (!imageWrap || !img) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      /* Accessibilité : on affiche directement l'état final. */
      if (reduceMotion) {
        gsap.set(imageWrap, { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(img, { scale: 1.02, x: 0 });
        gsap.set(gradient, { opacity: 1 });
        gsap.set(select('[data-hero="eyebrow-line"]'), { scaleX: 1 });
        gsap.set(select('[data-hero="reveal"]'), { opacity: 1, y: 0 });
        gsap.set(select(".service-word"), { yPercent: 0, opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      /* 1) Révélation de l'image : wipe latéral + dézoom de l'image. */
      tl.fromTo(
        imageWrap,
        { clipPath: "inset(0% 0% 0% 100%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.75,
          ease: "power4.inOut",
        },
        0,
      )
        .fromTo(
          img,
          { scale: 1.3, x: 50 },
          { scale: 1.02, x: 0, duration: 1.7, ease: "power3.out" },
          0,
        )
        /* 2) Le dégradé se pose pour la lisibilité. */
        .fromTo(
          gradient,
          { opacity: 0 },
          { opacity: 1, duration: 1, ease: "power2.out" },
          0.2,
        )
        /* 3) Le tiret de l'eyebrow se dessine. */
        .fromTo(
          select('[data-hero="eyebrow-line"]'),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
          0.2,
        )
        /* 4) L'eyebrow monte en fondu. */
        .to(
          select('[data-hero="eyebrow"]'),
          { opacity: 1, y: 0, duration: 0.5 },
          0.45,
        )
        /* 5) Le titre : chaque mot sort de son masque. */
        .fromTo(
          select(".service-word"),
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.07,
            ease: "power4.out",
          },
          0.45,
        )
        /* 6) Description + boutons. */
        .to(
          select('[data-hero="reveal"]'),
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: "power3.out",
          },
          0.8,
        );
    }, el);

    return () => ctx.revert();
  }, [service.slug, service.title, image]);

  return (
    <section
      ref={root}
      className="hero-under-nav relative isolate flex min-h-[calc(100%-50px)] w-full items-center overflow-hidden bg-green pt-8 text-white"
    >
      {/* ===== IMAGE (couverture du service ou visuel de repli) ===== */}
      <div
        aria-hidden
        data-hero="image-wrap"
        className="absolute inset-y-0 right-0 w-full overflow-hidden will-change-[clip-path] md:w-[82%] md:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.20)_18%,black_45%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.35)_18%,black_45%)]"
        style={{ clipPath: "inset(0% 0% 0% 100%)" }}
      >
        <Image
          fill
          priority
          sizes="(min-width: 768px) 82vw, 100vw"
          alt={service.cover?.alt ?? service.title}
          src={image}
          className="object-cover object-center will-change-transform"
          style={{ transform: "scale(1.3)" }}
        />
      </div>

      {/* ===== VOILE SOMBRE DESKTOP ===== */}
      <div
        aria-hidden
        data-hero="gradient"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-4/5 md:block"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #062a14 0%, rgba(6,42,20,0.92) 28%, rgba(17,97,39,0.55) 56%, rgba(17,97,39,0) 100%)",
        }}
      />

      {/* ===== VOILE SOMBRE MOBILE ===== */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 opacity-60 md:hidden"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(4,32,15,0.85) 0%, rgba(11,70,31,0.72) 42%, rgba(15,95,40,0.95) 72%, #0f5f28 100%)",
        }}
      />

      {/* ===== CONTENU ===== */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-24">
        {/* Eyebrow avec tiret */}
        <div className="mb-5 flex items-center gap-3">
          <span
            data-hero="eyebrow-line"
            aria-hidden
            className="block h-[2px] w-10 origin-left bg-yellow"
            style={{ transform: "scaleX(0)" }}
          />
          <p
            data-hero="eyebrow"
            className="text-[11px] font-bold uppercase tracking-[0.22em] text-yellow md:text-sm"
            style={REVEAL_STYLE}
          >
            Domaine d’expertise
          </p>
        </div>

        {/* Titre : révélation mot par mot via masque */}
        <h1 className="max-w-[760px] font-montserrat! text-[2.4rem] font-black uppercase leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
          {words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="-my-[0.14em] inline-block overflow-hidden pb-[0.14em] pt-[0.14em] align-bottom"
            >
              <span className="service-word inline-block">
                {word}
                {i < words.length - 1 ? "\u00A0" : ""}
              </span>
            </span>
          ))}
        </h1>

        {/* Accroche (le résumé et la présentation sont dans le corps de la page) */}
        {service.tagline ? (
          <p
            data-hero="reveal"
            className="mt-6 max-w-xl font-lato text-base leading-relaxed text-white/85 md:text-lg lg:text-xl"
            style={REVEAL_STYLE}
          >
            {service.tagline}
          </p>
        ) : null}

        {/* Actions */}
        <div className="mt-9 flex flex-wrap gap-4">
          <div data-hero="reveal" style={REVEAL_STYLE}>
            <PrimaryButton href={`/devis?service=${service.slug}`}>
              Demander un devis
            </PrimaryButton>
          </div>
          <div data-hero="reveal" style={REVEAL_STYLE}>
            <OutlineButton href="/services">Tous nos services</OutlineButton>
          </div>
        </div>
      </div>
    </section>
  );
}
