"use client";

import { useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HeroCards, type HeroCardItem } from "@/components/HeroCard";
import StrokeText from "@/components/StrokeText";
import { PrimaryButton } from "@/components/buttons/Primary-button";
import SpecularButton from "@/components/SpecularButton";
import CardSwap, { Card, CardSwapItem } from "@/components/CardSwap";
import {
  PublicArticle,
  PublicRealisation,
  PublicSettings,
  PublicTender,
} from "@/lib/types";

const items = [
  {
    title: "Réalisations",
    image: "images/portrait-man-working-as-engineer.jpg",
  },
  {
    title: "Equipement",
    image:
      "images/table-with-content-creator-stuff-camera-microphone-tripod-headphones-working-from-home.jpg",
  },
  {
    title: "Communication digital",
    image:
      "images/team-leader-online-videocall-with-workers-using-mobile-phone.jpg",
  },
];

gsap.registerPlugin(useGSAP);

/** Les 3 cartes du hero : dernière réalisation, dernier appel d'offres, dernière actualité. */
function buildHeroCards({
  realisations,
  tenders,
  articles,
}: Omit<HeroProps, "settings">) {
  const r = realisations?.[0];
  const t = tenders?.[0];
  const a = articles?.[0];
  const t2 = tenders?.[1];

  const cards: (HeroCardItem | null | undefined)[] = [
    r && {
      kind: "Réalisation",
      title: r.title,
      meta: r.serviceTitle ?? undefined,
      href: `/realisations/${r.slug}`,
      cover: r.cover,
    },
    t && {
      kind: "Appel d’offres",
      title: t.title,
      meta: t.deadline ? `${t.issuer} · clôture le ${t.deadline}` : t.issuer,
      href: `/appels-d-offres/${t.slug}`,
      badge: t.isOpen ? "Ouvert" : "Clos",
      cover: t.attachments[0]?.media ?? null,
    },
    a
      ? {
          kind: "Actualité",
          title: a.title,
          meta: a.publishedAt ?? undefined,
          href: `/actualites/${a.slug}`,
          cover: a.cover,
        }
      : {
          kind: "Appel d’offres",
          title: "Bonjour tous le monde",
          meta: "cloture",
          href: `/appels-d-offres/`,
          badge: "Ouvert",
          cover: {
            id: "hero-fallback",
            url: "/images/team-leader-online-videocall-with-workers-using-mobile-phone.jpg",
            alt: "",
            kind: "IMAGE",
            mime: "image/jpeg",
            width: null,
            height: null,
            variants: null,
          },
        },
  ];
  return cards.filter((c): c is HeroCardItem => Boolean(c));
}

const REVEALED = ["eyebrow", "description", "actions", "contacts"]
  .map((k) => `[data-hero="${k}"]`)
  .join(",");
const REVEAL_STYLE = { opacity: 0, transform: "translateY(24px)" } as const;

interface HeroProps {
  settings: PublicSettings;
  realisations: PublicRealisation[] | null;
  tenders?: PublicTender[] | null;
  articles?: PublicArticle[] | null;
}

export function Hero({
  settings: s,
  realisations,
  tenders,
  articles,
}: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const heroCards = buildHeroCards({ realisations, tenders, articles });

  const chips = [
    s.phones[0] && {
      href: `tel:${s.phones[0].replace(/\s/g, "")}`,
      label: s.phones[0],
    },
    s.email && { href: `mailto:${s.email}`, label: s.email },
  ].filter(Boolean) as { href: string; label: string }[];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Réduire les animations : tout s'affiche directement dans son état final.
      // (Avant, le sélecteur [data-hero="reveal"] ne correspondait à aucun élément :
      // le texte restait invisible pour ces utilisateurs.)
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set('[data-hero="image"]', { scale: 1.02, x: 0 });
        gsap.set('[data-hero="eyebrow-line"]', { scaleX: 1 });
        gsap.set(REVEALED, { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .fromTo(
            '[data-hero="image"]',
            { scale: 1.35, x: 60 },
            { scale: 1.02, x: 0, duration: 1.7 },
            0,
          )
          .fromTo(
            '[data-hero="eyebrow-line"]',
            { scaleX: 0 },
            { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
            0.2,
          )
          .to('[data-hero="eyebrow"]', { opacity: 1, y: 0, duration: 0.5 }, 0.5)
          .to(
            '[data-hero="description"]',
            { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
            0.8,
          )
          .to(
            '[data-hero="actions"]',
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.12 },
            1.0,
          )
          .to(
            '[data-hero="contacts"]',
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.07,
              ease: "power2.out",
            },
            1.1,
          );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="hero-under-nav relative isolate flex min-h-svh w-full items-center overflow-hidden bg-green pt-8 text-white"
    >
      {/* Photo de fond, décorative. */}
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <Image
          data-hero="image"
          fill
          priority
          sizes="100vw"
          alt=""
          src="/images/african-american-blogger-reviewing-studio-light-camera.jpg"
          className="object-cover object-center"
          style={{ transform: "scale(1.35)" }}
        />
      </div>

      {/* Voile pour la lisibilité. Un dégradé remplace le backdrop-blur plein écran,
          très coûteux à repeindre pendant l'animation sur un téléphone modeste. */}
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-90"
        style={{
          background: "linear-gradient(105deg,#197C33,#159b35e8 60%,#159b35b8)",
        }}
      />

      <div className="relative z-20 mx-auto flex w-full max-w-6xl gap-10 px-5 py-2 md:px-8 md:py-4 lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col justify-center">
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

          {/* aria-label : les lecteurs d'écran lisent la phrase, pas les lettres une à une. */}
          <h1
            aria-label={s.slogan}
            className="max-w-[720px] font-display text-4xl font-black uppercase leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:max-w-220 lg:text-7xl"
          >
            <StrokeText
              text={s.slogan}
              strokeColor="#ffd200"
              shadowColor="#ffd200"
              strokeStyle="solid"
              strokeWidth={1.5}
              dashLength={10}
              drawDuration={1}
              fillDelay={0.02}
              stagger={0.04}
              ease="power2.out"
              trigger="mount"
              fillMode="fade"
              wipeFrom="left"
              letterSpacing={-6}
              marching={false}
              hoverRedraw
              fontFamily="inherit"
              reverse={false}
            />
          </h1>

          <p
            data-hero="description"
            className="mt-4 max-w-xl font-montserrat! text-shadow-[8px] text-shadow-green-900 text-base leading-relaxed text-white/85 md:text-lg lg:text-xl"
            style={REVEAL_STYLE}
          >
            {s.shortPresentation ||
              "SCOM accompagne les entreprises, institutions, ONG, artistes et organisations dans la conception, la production et la diffusion de solutions de communication créatives et performantes."}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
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
                onClick={() => router.push("/realisations")}
              >
                Nos réalisations
              </SpecularButton>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-3 text-sm font-semibold">
              {chips.map((item) => (
                <a
                  key={item.label}
                  data-hero="contacts"
                  href={item.href}
                  className="rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-sm transition-colors duration-300 hover:border-yellow/40 hover:bg-white/20"
                  style={REVEAL_STYLE}
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}

          {s.address && (
            <p
              data-hero="contacts"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/75"
              style={REVEAL_STYLE}
            >
              <MapPin aria-hidden className="h-4 w-4 shrink-0 text-yellow" />
              <span>{s.address}</span>
            </p>
          )}
        </div>

        {/* delay : après les puces de contact (~1,1 s dans la timeline). */}
        {heroCards.length >= 2 && (
          <>
            <div className="bg-green-500 w-50 mt-100">
              {/* <CardSwap
                delay={3000}
                cardDistance={60}
                verticalDistance={120}
                depth={90}
                skewAmount={6}
                cardRadius={18}
                dim={0.5}
                intro
                height={220}
                className="h-45"
              >
                {items.map((item) => (
                  <ItemCard item={item} />
                ))}
              </CardSwap>*/}
              <HeroCards items={heroCards} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
const ItemCard = ({ item }: { item: CardSwapItem }) => (
  <Card className="bg-green-500!">
    <div className="box-border flex h-full flex-col gap-1.5 p-1.5">
      {(item.icon || item.title) && (
        <div className="flex h-[30px] min-w-0 flex-none items-center gap-2.5 px-1.5">
          {item.icon && (
            <span
              className="grid h-6 w-6 flex-none place-items-center rounded-full"
              style={{ background: "var(--swap-badge)" }}
            >
              {item.icon}
            </span>
          )}
          {item.title && (
            <span className="overflow-hidden font-poppins text-[14px] leading-[1.2] font-medium tracking-[-0.01em] text-ellipsis whitespace-nowrap">
              {item.title}
            </span>
          )}
        </div>
      )}
      {item.image && (
        <div
          className="relative min-h-0 flex-1 overflow-hidden"
          style={{
            borderRadius: "max(0px, calc(var(--swap-radius) - 6px))",
            background: "var(--swap-badge)",
          }}
        >
          <img
            src={item.image}
            alt={item.alt ?? item.title ?? ""}
            draggable={false}
            className="pointer-events-none absolute inset-0 block h-full w-full object-cover select-none [-webkit-user-drag:none]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        </div>
      )}
    </div>
  </Card>
);
