"use client";

import * as React from "react";
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Building2,
  Command,
  Frame,
  GalleryVerticalEnd,
  Globe,
  LayoutDashboard,
  Map,
  PieChart,
  ReceiptText,
  Settings2,
  SquareTerminal,
  Users,
  UsersRoundCollaboration,
  Workflow,
} from "lucide-react";

import { NavMain } from "@/components/nav-main";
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
import { AuthUser } from "@scom/shared";
import Link from "next/link";
import Image from "next/image";
import { NavPublic } from "./nav-main-collapse";

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Tableau de bord",
      url: "/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Personnels",
      url: "#",
      icon: Users,
    },
    {
      title: "Equipes",
      url: "#",
      icon: Building2,
    },
    {
      title: "Clients",
      url: "#",
      icon: UsersRoundCollaboration,
    },

    {
      title: "Factures",
      url: "#",
      icon: ReceiptText,
    },

    {
      title: "Paramètres",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
  ],
  public: {
    title: "Site public",
    url: "#",
    icon: Globe,
    items: [
      {
        title: "Services",
        url: "/dashboard/services",
        icon: Workflow,
      },
      {
        title: "Pages",
      },
    ],
  },
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
};

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: AuthUser }) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1! h-15 px-4"
              render={
                <Link href="#" className="px-4">
                  <Image src="/logo.svg" alt="logo" width={40} height={40} />
                  <span className="text-base font-semibold">SCOM</span>
                </Link>
              }
            ></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavPublic items={data.public} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
