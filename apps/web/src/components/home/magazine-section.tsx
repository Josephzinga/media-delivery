import { DEFAULT_PAGES } from "@/lib/defaults";
import type { PublicPage } from "@/lib/types";

export function MagazineSection({ page }: { page?: PublicPage | null }) {
  const fallback = DEFAULT_PAGES.find((item) => item.slug === "magazine");
  const body = page?.body ?? fallback?.body;

  if (!body) return null;

  return (
    <section className="bg-green py-10 text-white sm:py-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-2 md:items-center">
        <div className="mx-auto w-full max-w-xs">
          <div
            className="aspect-[0.72] -rotate-3 p-6 shadow-2xl"
            style={{
              backgroundImage:
                "linear-gradient(150deg, #f4e500 0 23%, #159b35 23% 100%)",
            }}
          >
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-green">
              SCOM · Publications
            </p>
            <h3 className="mt-12 font-display text-4xl font-black uppercase leading-none">
              Le Mag
              <br />
              SCOM
            </h3>
            <p className="mt-6 text-sm font-semibold text-green">
              Regards · Idées · Initiatives
            </p>
          </div>
        </div>

        <div>
          {body.eyebrow ? (
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow">
              {body.eyebrow}
            </p>
          ) : null}
          <h2 className="mt-3 font-display text-3xl font-black uppercase leading-tight md:text-4xl">
            {body.title}
          </h2>
          {body.description ? (
            <p className="mt-4 text-sm leading-relaxed text-white/80 md:text-base">
              {body.description}
            </p>
          ) : null}
          {body.note ? (
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              {body.note}
            </p>
          ) : null}
          <a
            href="/contact"
            className="mt-7 inline-flex items-center justify-center bg-yellow px-6 py-3 text-sm font-bold uppercase text-ink transition-colors hover:brightness-95"
          >
            Être informé des parutions
          </a>
        </div>
      </div>
    </section>
  );
}
