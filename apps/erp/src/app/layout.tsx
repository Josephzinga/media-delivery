import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/providers/query-client.provider";
import { Toaster } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/providers/theme-provider";
import {
  bricolage,
  instrument, notoSans,
  playfairDisplayHeading,
  poppins,
} from "@/lib/fonts";

export const metadata: Metadata = {
  title: {
    default: "SCOM ERP",
    template: "%s | SCOM ERP",
  },
  description: "Espace de gestion du contenu du site SCOM.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${bricolage.variable} ${notoSans.variable} ${instrument.variable} ${poppins.variable} ${playfairDisplayHeading.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            {children}
            <Toaster />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
