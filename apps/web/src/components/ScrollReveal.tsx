"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface ScrollRevealProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Sélecteur des éléments à révéler. Par défaut : les enfants directs. */
  selector?: string;
  distance?: number;
  stagger?: number;
  duration?: number;
  start?: string;
}

/**
 * Révèle les éléments d'une section les uns après les autres quand elle entre
 * dans le viewport. Le HTML reste visible sans JS : GSAP pose l'état initial
 * uniquement après l'hydratation.
 */
export function ScrollReveal({
  children,
  selector,
  distance = 32,
  stagger = 0.12,
  duration = 0.7,
  start = "top 85%",
  className,
  ...props
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const targets = selector
      ? Array.from(el.querySelectorAll<HTMLElement>(selector))
      : (Array.from(el.children) as HTMLElement[]);
    if (targets.length === 0) return undefined;

    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
    ) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: distance },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [selector, distance, stagger, duration, start]);

  return (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  );
}

export default ScrollReveal;
