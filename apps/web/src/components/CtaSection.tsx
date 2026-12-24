import { OutlineButton } from "./buttons/OutlineButton";
import { PrimaryButton } from "./buttons/Primary-button";

export interface CtaSectionProps {
  title: string;
  description: string;
}
export default function CtaSection({ title, description }: CtaSectionProps) {
  return (
    <section className="flex items-center bg-gradient-to-tr from-yellow via-green/80 to-green md:h-50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 text-center md:flex-row md:text-left">
        <div>
          <h2 className="font-montserrat text-2xl font-black uppercase">
            {title}
          </h2>
          <p className="mt-1 text-sm lg:text-base font-semibold text-ink/80">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <PrimaryButton href="/devis">Demander un devis</PrimaryButton>
          <OutlineButton href="/contact">Nous contacter</OutlineButton>
        </div>
      </div>
    </section>
  );
}
