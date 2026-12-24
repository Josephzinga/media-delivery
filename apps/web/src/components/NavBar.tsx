"use client";

import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/nav";
import PillNav from "./PillNav";
import { PRIMARY_COLOR, PrimaryButton } from "./buttons/Primary-button";

/**
 * Détermine le lien de navigation actif à partir de la route courante.
 * Les sous-routes (ex. `/services/digital`) activent leur entrée parente.
 * Retourne une chaîne vide quand aucune entrée ne correspond : l'état actif
 * est alors explicitement désactivé au lieu de retomber sur « Accueil ».
 */
function resolveActiveHref(pathname: string | null): string | undefined {
  if (!pathname) return undefined;
  const match = NAV_LINKS.find(({ href }) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`),
  );
  return match?.href ?? "";
}

export function NavBar({ activeHref }: { activeHref?: string }) {
  const pathname = usePathname();
  // La prop `activeHref` peut surcharger la détection automatique, sinon on
  // la déduit de la route et on la fait descendre dans PillNav.
  const currentHref = activeHref ?? resolveActiveHref(pathname);

  return (
    // Navbar flottante : `fixed` la garde ancrée en haut de l'écran pendant
    // le scroll. Elle ne prend aucune place dans le flux et se superpose au
    // Hero. `pointer-events-none` laisse la page interactive ; seuls les
    // éléments de la nav réactivent les pointeurs.
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 w-full px-4 pt-5 sm:px-6 lg:px-8">
      {/* Le parent de PillNav garde toute la largeur disponible : le
          `collapse="auto"` peut ainsi mesurer correctement et passer en
          menu burger quand les liens ne tiennent plus. Centré sur mobile,
          réparti de part et d'autre sur desktop avec le bouton devis à droite. */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center lg:justify-center gap-4">
        <PillNav
          logo="/images/icon.svg"
          logoAlt="SCOM"
          logoHref="/"
          items={NAV_LINKS}
          activeHref={currentHref}
          itemStyle="pill"
          hoverEffect="fill"
          indicator="dot"
          layout="split"
          surface="glass"
          size="md"
          bounce={0.3}
          stretch={0.5}
          collapse="auto"
          highlightColor={PRIMARY_COLOR}
          /* L'animation d'entrée est portée par le Hero : éviter deux entrées au montage. */
          intro={false}
          className="pointer-events-auto"
        />

        <div className="pointer-events-auto hidden lg:block">
          <PrimaryButton className="px-1" size="sm" href="/devis">
           Parlons de votre projet
          </PrimaryButton>
        </div>
      </div>
    </header>
  );
}
