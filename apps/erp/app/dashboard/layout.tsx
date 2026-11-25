import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getCurrentUser } from "@/lib/auth";
import { getQueryClient } from "@/lib/get-query-client";
import { currentUserQueryKey } from "@/lib/auth-query";
import { UserHydrator } from "@/components/user-hydrator";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  const queryClient = getQueryClient();
  queryClient.setQueryData(currentUserQueryKey, user);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UserHydrator user={user} />
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar user={user} variant="floating" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <main className="@container/main flex flex-1 flex-col gap-2 p-4 md:p-6">
              {children}
            </main>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </HydrationBoundary>
  );
}
