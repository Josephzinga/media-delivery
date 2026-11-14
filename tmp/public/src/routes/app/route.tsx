import {createFileRoute, Outlet, redirect, useMatchRoute} from '@tanstack/react-router'
import {SidebarInset, SidebarProvider, useSidebar} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import {SiteHeader} from "@/components/site-header";
import { useMediaQuery } from "@/hooks/use-media-query";
import {useEffect} from "react";
import {meQueryOptions} from "@/lib/clients.queries";
import {cn} from "@/lib/utils";

export const Route = createFileRoute('/app')({
  component: RouteComponent,
    loader: ({context: {queryClient, auth}}) => {
      queryClient.ensureQueryData(meQueryOptions())
    },

})

function RouteComponent() {
    const isMobile = useMediaQuery("(max-width: 640px)");

    return     (
      <SidebarProvider
          style={
              {
                  "--sidebar-width": "18rem",
                  "--sidebar-width-mobile": "20rem",
              } as React.CSSProperties
          }
       ><AppSidebar collapsible="icon"/>
          <SidebarInset>
              <SiteHeader/>
              <main className="h-svh">
                  <Outlet/>
              </main>
          </SidebarInset>
      </SidebarProvider>
  )
}
