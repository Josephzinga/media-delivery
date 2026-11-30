import type { Metadata } from "next";
import { Inter, Montserrat, Lato } from "next/font/google";
import "./globals.css";
import { apiGet } from "@/lib/api";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { localBusinessJsonLd } from "@/lib/jsonld";
import type { PublicSettings } from "@/lib/types";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { NavBar } from "@/components/NavBar";
import {
  bricolage,
  instrument,
  inter,
  montserrat,
  playfairDisplayHeading,
  poppins,
} from "@/lib/font";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "SCOM – Agence de communication globale | Bamako, Mali",
    template: "%s | SCOM",
  },
  description:
    "SCOM, agence de communication globale et production multimédia à Bamako : communication institutionnelle, digitale, production audiovisuelle, événementiel. Au cœur de votre visibilité.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "SCOM",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings =
    (await apiGet<PublicSettings>("/public/settings", ["settings"], 3600)) ??
    DEFAULT_SETTINGS;

  return (
    <html
      lang="fr"
      className={`${montserrat.variable} ${poppins.variable} ${inter.variable} ${bricolage.variable} ${instrument.variable} ${playfairDisplayHeading.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd(settings)),
          }}
        />
        <NavBar />
        <main className="min-h-[60vh]">{children}</main>
        <Footer settings={settings} />
        <WhatsAppButton settings={settings} />
      </body>
    </html>
  );
}
