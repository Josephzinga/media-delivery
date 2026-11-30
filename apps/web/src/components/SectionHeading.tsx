export function SectionHeading({ eyebrow, title, href }: { eyebrow?: string; title: string; href?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">{eyebrow}</p>}
        <h2 className="font-display text-2xl font-black uppercase leading-tight md:text-3xl">{title}</h2>
      </div>
      {href && (
        <a href={href} className="shrink-0 text-sm font-bold uppercase text-green underline-offset-4 hover:underline">
          Tout voir →
        </a>
      )}
    </div>
  );
}
