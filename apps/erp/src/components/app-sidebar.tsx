"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AuthUser } from "@scom/shared";

import { NavMain } from "@/components/nav-main";
import { NavPublic } from "./nav-main-collapse";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { navItems } from "@/lib/navigation";

function isItemActive(pathname: string, url: string) {
  if (!url || url === "#") return false;
  return pathname === url || pathname.startsWith(`${url}/`);
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: AuthUser }) {
  const pathname = usePathname();

  const visibleNavMain = navItems.navMain
    .filter((item) => item.visible.includes(user.role))
    .map((item) => {
      const subItems = item.items?.filter((subItem) =>
        subItem.visible.includes(user.role),
      );
      const isActive =
        isItemActive(pathname, item.url) ||
        Boolean(
          subItems?.some((subItem) => isItemActive(pathname, subItem.url)),
        );

      return {
        ...item,
        isActive,
        items: subItems,
      };
    });

  const visiblePublicItems = navItems.public.items
    .filter((item) => item.visible.includes(user.role))
    .map((item) => ({
      ...item,
      isActive: isItemActive(pathname, item.url),
    }));

  const publicNav = {
    ...navItems.public,
    isActive: visiblePublicItems.some((item) => item.isActive),
    items: visiblePublicItems,
  };

  const visibleProjects = navItems.projects.filter((project) =>
    project.visible.includes(user.role),
  );

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1! h-15 px-4"
              render={
                <Link href="#" className="flex items-center gap-4 px-4">
                  <Image src="/logo.svg" alt="logo" width={40} height={40} />
                  <span className="text-base md:text-xl bg-gradient-to-r from-green-500 to-emerald-100 bg-clip-text text-transparent font-bold font-bricolage">
                    SCOM
                  </span>
                </Link>
              }
            ></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={visibleNavMain} />
        {publicNav.visible.includes(user.role) && publicNav.items.length > 0 ? (
          <NavPublic items={publicNav} />
        ) : null}
        {visibleProjects.length > 0 ? (
          <NavProjects projects={visibleProjects} />
        ) : null}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
