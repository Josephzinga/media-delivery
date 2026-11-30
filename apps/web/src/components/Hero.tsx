"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { gsap } from "gsap";
import type { PublicSettings } from "@/lib/types";
import { PrimaryButton } from "./buttons/Primary-button";
import { OutlineButton } from "./buttons/OutlineButton";
import StrokeText from "./StrokeText";
import SpecularButton from "./SpecularButton";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** État initial des éléments "reveal" (avant animation GSAP). */
const REVEAL_STYLE = { opacity: 0, transform: "translateY(24px)" } as const;

export function Hero({ settings: s }: { settings: PublicSettings }) {
  const root = useRef<HTMLElement>(null);
  const words = s.slogan.split(/\s+/).filter(Boolean);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return undefined;

    const select = (selector: string) =>
      Array.from(el.querySelectorAll(selector));
    const imageWrap = el.querySelector<HTMLElement>('[data-hero="image-wrap"]');
    const image = el.querySelector<HTMLImageElement>("img");
    const gradient = el.querySelector<HTMLElement>('[data-hero="gradient"]');
    if (!imageWrap || !image) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      /* Accessibilité : on affiche directement l'état final. */
      if (reduceMotion) {
        gsap.set(imageWrap, { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(image, { scale: 1.02, x: 0 });
        gsap.set(gradient, { opacity: 1 });
        gsap.set(select('[data-hero="eyebrow-line"]'), { scaleX: 1 });
        gsap.set(select('[data-hero="reveal"]'), { opacity: 1, y: 0 });
        gsap.set(select(".hero-word"), { yPercent: 0, opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      /* 1) Révélation de l'image : wipe latéral (droite → gauche)
            + léger glissement et dézoom de l'image (settle). */
      tl.fromTo(
        imageWrap,
        { clipPath: "inset(0% 0% 0% 100%)", duration: 0.4 },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power4.inOut" },
        0,
      )
        .fromTo(
          image,
          { scale: 1.35, x: 60 },
          { scale: 1.02, x: 0, duration: 1.7, ease: "power3.out" },
          0,
        )
        /* 2) Le gradient apparaît pour "poser" la lisibilité. */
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
        /* 4) Le texte de l'eyebrow monte en fondu. */
        .to(
          select('[data-hero="eyebrow"]'),
          { opacity: 1, y: 0, duration: 0.5 },
          0.5,
        )
        /* 5) Le titre : chaque mot sort de son masque. */
        .fromTo(
          select(".hero-word"),
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: "power4.out",
          },
          0.5,
        )
        /* 6) Description */
        .to(
          select('[data-hero="description"]'),
          { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
          0.8,
        )
        /* 7) Boutons */
        .to(
          select('[data-hero="actions"]'),
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.12,
            ease: "power3.out",
          },
          1.0,
        )
        /* 8) Chips de contact */
        .to(
          select('[data-hero="contacts"]'),
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.07,
            ease: "power2.out",
          },
          1.1,
        );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative pt-8 w-full isolate min-h-screen overflow-hidden bg-green text-white"
    >
      {/* ===== IMAGE (80% de large, reveal par clip-path) ===== */}
      {/* Le mask-image fait disparaître le bord GAUCHE de l'image dans le
          fond vert : la transition est progressive au lieu d'être une
          coupure nette. Il ne s'applique que sur desktop (md+), car sur
          mobile l'image occupe toute la largeur et se fond verticalement. */}
      <div
        aria-hidden
        data-hero="image-wrap"
        className="absolute inset-y-0 right-0 w-full overflow-hidden will-change-[clip-path] md:w-[80%] md:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.20)_18%,black_45%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.35)_18%,black_45%)]"
        style={{ clipPath: "inset(0% 0% 0% 100%)" }}
      >
        <Image
          fill
          priority
          sizes="(min-width: 768px) 80vw, 100vw"
          alt="Agence de communication au travail en studio"
          src="/images/5.png"
          className="object-cover object-center will-change-transform"
          style={{ transform: "scale(1.35)" }}
        />
      </div>

      {/* ===== VOILE SOMBRE DESKTOP (lisibilité du texte) ===== */}
      {/* Vert quasi noir à gauche → vert fondu → transparent à droite.
          Couvre toute la colonne de texte (environ 50% de l'écran) et
          s'efface là où l'image devient pleinement visible. */}
      <div
        aria-hidden
        data-hero="gradient"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-4/7 md:block"
        style={{
          backgroundImage:
            "linear-gradient(90deg, #062a14 0%, rgba(6,42,20,0.92) 26%, rgba(17,97,39,0.55) 52%, rgba(17,97,39,0) 100%)",
        }}
      />

      {/* ===== VOILE SOMBRE MOBILE (image derrière le texte) ===== */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 md:hiddenn opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(4,32,15,0.85) 0%, rgba(11,70,31,0.72) 42%, rgba(15,95,40,0.95) 72%, #0f5f28 100%)",
        }}
      />

      {/* ===== CONTENU ===== */}
      <div className="relative z-20 mx-auto flex h-full max-w-6xl flex-col justify-center px-5 py-20 md:px-8 md:py-24">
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
            Agence de communication globale — Bamako
          </p>
        </div>

        {/* Titre : révélation mot par mot via masque */}
        <h1 className="max-w-[720px] lg:max-w-220 font-display font-black uppercase leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
          <StrokeText
            text={s.slogan}
            strokeColor="#ffd200"
            shadowColor="#ffd200"
            strokeStyle="solid"
            strokeWidth={2}
            dashLength={10}
            drawDuration={1}
            fillDelay={0.15}
            stagger={0.06}
            ease="power2.out"
            trigger="mount"
            fillMode="wipe"
            wipeFrom="left"
            letterSpacing={-6}
            marching={false}
            hoverRedraw
            fontFamily="inherit"
            reverse={false}
          />
        </h1>

        {/* Description */}
        <p
          data-hero="description"
          className="mt-6 font-lato max-w-xl text-base leading-relaxed text-white/85 md:text-lg lg:text-xl"
          style={REVEAL_STYLE}
        >
          Communication institutionnelle, digitale, management culturel et
          artistique, production audiovisuelle, événementiel : nous mettons
          votre projet au cœur de votre visibilité.
        </p>

        {/* Actions */}
        <div className="mt-9 flex flex-wrap gap-4">
          <div data-hero="actions" style={REVEAL_STYLE}>
            <PrimaryButton href="/devis">Demander un devis</PrimaryButton>
          </div>
          <div data-hero="actions" style={REVEAL_STYLE}>
            <SpecularButton
              size="md"
              radius={25}
              tint="#34d399"
              tintOpacity={0.04}
              textColor="#f5f5f5"
              lineColor="#ffffff"
              baseColor="#34d399"
              intensity={1}
              idleIntensity={0.35}
              shineSize={10}
              shineFade={34}
              thickness={1.2}
              glow={1}
              followMouse
              proximity={250}
              onClick={() => console.log("clicked")}
            >
              Nos réalisations
            </SpecularButton>
          </div>
        </div>

        {/* Contacts */}
        <div className="mt-10 flex flex-wrap gap-3 text-sm font-semibold">
          {[
            {
              href: `tel:${s.phones[0]?.replace(/\s/g, "")}`,
              label: s.phones[0],
            },
            { href: `mailto:${s.email}`, label: s.email },
            {
              href: s.socials.facebook ?? "#",
              label: "Facebook /SCOMAGENCE",
              external: true,
            },
          ].map((item) => (
            <a
              key={item.label}
              data-hero="contacts"
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-sm transition-colors duration-300 hover:border-yellow/40 hover:bg-white/20"
              style={REVEAL_STYLE}
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Adresse */}
        <p
          data-hero="contacts"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/75"
          style={REVEAL_STYLE}
        >
          <MapPin aria-hidden className="h-4 w-4 shrink-0 text-yellow" />
          <span>{s.address}</span>
        </p>
      </div>
    </section>
  );
}
