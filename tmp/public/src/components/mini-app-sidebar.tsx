import * as React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader, SidebarProvider,
} from "@/components/ui/sidebar";
import { NavUser } from "@/components/nav-user";
import { useUserStore } from "@/stores/user.store";
import { data } from "@/lib/sidebar-data";
import { CommandIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function MiniAppSidebar() {
  const { user } = useUserStore();
  const allNavItems = [...data.navMain, ...data.documents, ...data.navSecondary];
  return (

     <Sidebar
         className="w-[calc(var(--spacing)*14)]" // Barre latérale plus
         // fine
         collapsible="none"
     >
       <SidebarHeader className="h-[calc(var(--spacing)*12)] justify-center">
         <Link to="/" className="p-1.5">
           <CommandIcon className="size-5" />
         </Link>
       </SidebarHeader>
       <SidebarContent className="flex flex-col items-center justify-center">
         <TooltipProvider>
           <nav className="flex flex-col items-center gap-2">
             {allNavItems.map((item) => (
                 <Tooltip key={item?.title || item.name}>
                   <TooltipTrigger>
                     <Link
                         to={item.url}
                         className={cn(
                             "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8",
                             // Vous pouvez ajouter une classe 'active' ici si nécessaire
                         )}
                     >
                       <item.icon className="h-5 w-5" />
                       <span className="sr-only">{item?.title || item.name}</span>
                     </Link>
                   </TooltipTrigger>
                   <TooltipContent side="right">{item?.title || item.name}</TooltipContent>
                 </Tooltip>
             ))}
           </nav>
         </TooltipProvider>
       </SidebarContent>
       <SidebarFooter className="justify-center">
         <NavUser user={user} isCollapsed />
       </SidebarFooter>
     </Sidebar>
  );
}
