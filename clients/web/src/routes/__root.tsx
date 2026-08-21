import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import appCss from "./globals.css?url";
import { Toaster } from "@/components/ui/toast";
import { User } from "@/types";
import "@fontsource/inter";
import "@fontsource/poppins";
import App from "@/main";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ClientProvider } from "@/components/providers/query-client-provider";
import { Suspense } from "react";
import { QueryClient } from "@tanstack/react-query";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import {UserStore} from "@/stores/user.store";

interface RouterContext {
  queryClient: QueryClient;
  auth: UserStore
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "Scom",
        content: "Plateforme de livraison et streaming media",
      },
      { title: "Media Delivery — Bamako", "aria-description": "" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Toaster />
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
       <ThemeProvider defaultTheme="system">
          <TooltipProvider>
            <Suspense
              fallback={
                <div className="flex h-screen items-center justify-center">
                  Chargement...
                </div>
              }
            >
              {children}
            </Suspense>
          </TooltipProvider>
       </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
