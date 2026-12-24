import { Megaphone, PenLine, Printer, Shirt } from "lucide-react";
import { DEFAULT_PAGES } from "@/lib/defaults";
import type { PublicPage } from "@/lib/types";
import ScrollReveal from "@/components/ScrollReveal";
import ChromaGrid from "../ChromaGrid";
import { PrimaryButton } from "../buttons/Primary-button";

const TILES = [
  {
    icon: Printer,
    label: "Affiches & flyers",
    accent: "#8af329",
    image: "/images/affiche.jpeg",
  },
  {
    icon: Shirt,
    label: "Textile personnalisé",
    accent: "#13de57",
    image: "/images/959055683229125396.jpeg",
  },
  {
    icon: Megaphone,
    label: "Kakémonos",
    accent: "#e6f114",
    image: "/images/2.png",
  },
  {
    icon: PenLine,
    label: "Papeterie & objets",
    accent: "#c7cd10",
    image: "/images/4.png",
  },
];

export function SupportsSection({ page }: { page?: PublicPage | null }) {
  const fallback = DEFAULT_PAGES.find((item) => item.slug === "supports");
  const body = page?.body ?? fallback?.body;

  if (!body) return null;

  return (
    <section className="bg-gradient-to-br from-green to-green-dark py-10 text-white sm:py-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
        <div>
          {body.eyebrow ? (
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow">
              {body.eyebrow}
            </p>
          ) : null}
          <h2 className="mt-3 max-w-2xl font-montserrat text-3xl font-black uppercase leading-tight md:text-4xl">
            {body.title}
          </h2>
          {body.description ? (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">
              {body.description}
            </p>
          ) : null}

          {body.items && body.items.length > 0 ? (
            <ScrollReveal className="mt-6 grid gap-2 sm:grid-cols-2">
              {body.items.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="flex items-start gap-2 text-sm"
                >
                  <span
                    aria-hidden
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-yellow"
                  />
                  <span>{item.title}</span>
                </div>
              ))}
            </ScrollReveal>
          ) : null}

          <PrimaryButton
            href="/devis"
            className="mt-8 inline-flex items-center justify-center bg-yellow px-6 py-3 text-sm font-bold uppercase"
          >
            Demander un devis
          </PrimaryButton>
        </div>

        <ScrollReveal className="">
          <ChromaGrid
            className=""
            items={TILES.map((item) => ({
              title: item.label,
              image: item?.image,
              accent: item.accent,
            }))}
            columns={3}
            radius={260}
            reveal="spotlight"
            minCardWidth={180}
            gap={12}
            aspectRatio="3 / 2"
            cardRadius={22}
            showInfo
            frame={false}
            softness={0.6}
            damping={0.45}
            fadeOut={0.6}
            grayscale={1}
            dim={0.12}
            glow={0.5}
            borderGlow={1}
          />
          {/*{TILES.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex min-h-28 flex-col justify-between rounded-xl bg-white p-4 text-green transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Icon aria-hidden className="h-6 w-6" />
              <span className="text-sm font-bold leading-tight">{label}</span>
            </div>
          ))}*/}
        </ScrollReveal>
      </div>
    </section>
  );
}
