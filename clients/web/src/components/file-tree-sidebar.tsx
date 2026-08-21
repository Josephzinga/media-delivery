import {BucketFolderTree} from "./ButcketTree";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent, SidebarHeader,
    SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail,
    SidebarSeparator,
    SidebarTrigger, useSidebar
} from "./ui/sidebar";
import {Database} from "lucide-react";
import {cn} from "@/lib/utils";
import * as React from "react";

export function FileTreeSideBar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {

  return (
    <Sidebar {...props}>
      <SidebarContent className="bg-secondary">
        <SidebarHeader>
          <SidebarMenu>
             <SidebarMenuItem >
                 <SidebarMenuButton
                     className="data-[slot=sidebar-menu-button]:p-1.5!"
                     render={<a href="#" />}
                 >
                 <Database size={16} className="text-amber-400" />
                  <span className="text-base font-semibold tracking-wide ">
                    Explorateur
                  </span>
                     </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <BucketFolderTree />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
