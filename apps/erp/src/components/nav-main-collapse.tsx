"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import Link from "next/link";

export function NavPublic({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url?: string;
      icon?: LucideIcon;
    }[];
  };
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Gestion du site public</SidebarGroupLabel>
      <SidebarMenu>
        <Collapsible
          key={items.title}
          defaultOpen={items.isActive}
          className="group/collapsible"
          render={
            <SidebarMenuItem>
              <CollapsibleTrigger
                render={
                  <SidebarMenuButton tooltip={items.title}>
                    {items.icon && <items.icon />}
                    <span>{items.title}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                }
              ></CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {items.items?.map((subItem) => (
                    <SidebarMenuSubItem key={subItem.title}>
                      <SidebarMenuSubButton
                        render={
                          <Link href={subItem.url ?? "#"}>
                            {subItem.icon && <subItem.icon />}
                            <span>{subItem.title}</span>
                          </Link>
                        }
                      ></SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          }
        ></Collapsible>
      </SidebarMenu>
    </SidebarGroup>
  );
}
