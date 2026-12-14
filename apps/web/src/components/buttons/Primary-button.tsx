"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/** Couleur de base (vert) du bouton primaire — partagée avec la navigation. */
export const PRIMARY_COLOR = "#f4e500";

interface Props {
  href: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md";
}

export function PrimaryButton({
  href,
  children,
  className = "inline-flex",
  size = "md",
}: Props) {
  const root = useRef<HTMLAnchorElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const shine = useRef<HTMLSpanElement>(null);
  const arrow = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Traînée lumineuse qui parcourt la bordure (plus lente, plus élégante)
        if (trail.current) {
          gsap.to(trail.current, {
            rotation: 360,
            duration: 4.5,
            ease: "none",
            repeat: -1,
            transformOrigin: "50% 50%",
          });
        }

        // Shine diagonal périodique
        if (shine.current) {
          gsap.fromTo(
            shine.current,
            { xPercent: -150 },
            {
              xPercent: 350,
              duration: 3,
              repeat: -1,
              repeatDelay: 2,
              ease: "power2.inOut",
            },
          );
        }
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const handleEnter = () => {
    if (!root.current) return;
    gsap.to(root.current, { scale: 1.03, duration: 0.35, ease: "power2.out" });
    if (arrow.current) {
      gsap.to(arrow.current, { x: 5, duration: 0.35, ease: "power2.out" });
    }
  };

  const handleLeave = () => {
    if (!root.current) return;
    gsap.to(root.current, { scale: 1, duration: 0.35, ease: "power2.out" });
    if (arrow.current) {
      gsap.to(arrow.current, { x: 0, duration: 0.35, ease: "power2.out" });
    }
  };

  const sizing =
    size === "sm"
      ? "min-h-10 px-3 py-3 text-sm"
      : "min-h-12 px-8 py-3 text-[1rem]";

  return (
    <Link
      ref={root}
      href={href}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`${className} group relative isolate items-center justify-center gap-2.5 overflow-hidden rounded-full font-semibold tracking-wide text-emerald-50 ${sizing}`}
    >
      {/* ===== BORDURE : TRAÎNÉE LUMINEUSE ÉMERAUDE (fine, élégante) ===== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        <span
          ref={trail}
          className="absolute -inset-[150%]"
          style={{
            // Segment court = effet "comète" plutôt que "halo"
            backgroundImage:
              "conic-gradient(from 0deg, transparent 0deg 290deg, #34d399 315deg, #6ee7b7 335deg, #a7f3d0 345deg, transparent 360deg)",
          }}
        />
      </span>

      {/* ===== FOND INTÉRIEUR VERT FORÊT ===== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1.5px] rounded-full transition-all duration-300 group-hover:brightness-110"
        style={{
          background: `linear-gradient(135deg, ${PRIMARY_COLOR} 0%, ${PRIMARY_COLOR} 100%)`,
        }}
      />

      {/* ===== GLOW INTERNE AU HOVER ===== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1.5px] rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow:
            "inset 0 0 25px rgba(52, 211, 153, 0.15), 0 0 30px rgba(16, 185, 129, 0.2)",
        }}
      />
      {/* ===== SHINE DIAGONAL ===== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        <span
          ref={shine}
          className="absolute top-0 left-0 h-full w-[40%] -skew-x-12"
          style={{
            background:
              "linear-gradient(105deg, transparent 0%, rgba(167, 243, 208, 0.35) 50%, transparent 100%)",
          }}
        />
      </span>

      {/* ===== CONTENU : TEXTE + FLÈCHE (letter-spacing animé au hover) ===== */}
      <span className="relative text-black z-10 inline-flex items-center gap-2.5 transition-[letter-spacing] duration-300 ">
        {children}
        <svg
          ref={arrow}
          className="h-5 w-5 text-black shrink-0 text-emerald-300"
          viewBox="0 0 24 24"
          fill="none"
          stroke="black"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}
