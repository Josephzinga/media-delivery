"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md";
};

export function OutlineButton({
  href,
  children,
  className = "inline-flex",
  size = "md",
}: Props) {
  const root = useRef<HTMLAnchorElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const arrow = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Traînée TRÈS lente sur la bordure (effet discret)
        if (trail.current) {
          gsap.to(trail.current, {
            rotation: 360,
            duration: 12,
            ease: "none",
            repeat: -1,
            transformOrigin: "50% 50%",
          });
        }
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const handleEnter = () => {
    if (!root.current) return;
    gsap.to(root.current, { scale: 1.02, duration: 0.3, ease: "power2.out" });
    if (fill.current) {
      gsap.to(fill.current, { opacity: 1, duration: 0.4, ease: "power2.out" });
    }
    if (arrow.current) {
      gsap.to(arrow.current, { x: 4, duration: 0.3, ease: "power2.out" });
    }
  };

  const handleLeave = () => {
    if (!root.current) return;
    gsap.to(root.current, { scale: 1, duration: 0.3, ease: "power2.out" });
    if (fill.current) {
      gsap.to(fill.current, { opacity: 0, duration: 0.4, ease: "power2.out" });
    }
    if (arrow.current) {
      gsap.to(arrow.current, { x: 0, duration: 0.3, ease: "power2.out" });
    }
  };

  const sizing =
    size === "sm"
      ? "min-h-10 px-5 py-2 text-sm"
      : "min-h-12 px-8 py-3 text-[1rem]";

  return (
    <Link
      ref={root}
      href={href}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`${className} group relative isolate items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium tracking-wide text-emerald-100 ${sizing}`}
    >
      {/* ===== BORDURE : TRAÎNÉE LENTE ===== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        <span
          ref={trail}
          className="absolute -inset-[150%]"
          style={{
            backgroundImage:
              "conic-gradient(from 0deg, transparent 0deg 320deg, #34d399 340deg, #6ee7b7 355deg, transparent 360deg)",
          }}
        />
      </span>

      {/* ===== FOND INTÉRIEUR TRANSPARENT (outline) ===== */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1.5px] rounded-full"
        style={{
          background: "rgba(10, 46, 31, 0.6)",
          backdropFilter: "blur(8px)",
        }}
      />

      {/* ===== FILL AU HOVER (opacité animée via GSAP) ===== */}
      <span
        ref={fill}
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1.5px] rounded-full opacity-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(20, 83, 45, 0.9) 0%, rgba(6, 78, 59, 0.9) 100%)",
        }}
      />

      {/* ===== CONTENU ===== */}
      <span className="relative z-10 inline-flex items-center gap-2.5 transition-[letter-spacing,color] duration-300 group-hover:tracking-[0.04em] group-hover:text-emerald-50">
        {children}
        <svg
          ref={arrow}
          className="h-4 w-4 shrink-0 text-emerald-300 transition-colors duration-300 group-hover:text-emerald-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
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
