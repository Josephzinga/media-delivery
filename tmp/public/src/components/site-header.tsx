import { Separator } from "@/components/ui/separator"
import {SidebarTrigger, useSidebar} from "@/components/ui/sidebar"
import {Button} from "@/components/ui/button";
import {SidebarIcon} from "lucide-react";
import {AppSidebar} from "@/components/app-sidebar";
import {useMatchRoute} from "@tanstack/react-router";
import {useMediaQuery} from "@/hooks/use-media-query";
import {useEffect} from "react";

export function SiteHeader() {
    const {open, setOpen} = useSidebar()
    const matchRoute = useMatchRoute();
    const isMobile = useMediaQuery("(max-width: 640px)");

    const isOnTreeRoute = matchRoute({ to: "/app/tree" });

    const showMiniSidebar = isMobile || !!isOnTreeRoute;

    useEffect(() => {
        if (showMiniSidebar) {
            setOpen(false)
        } else {
            setOpen(true)
        }
    }, [showMiniSidebar, setOpen, open]);

    return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
       <Button onClick={() => setOpen(!open)}>
           <SidebarIcon/>
       </Button>
        <Separator
          orientation="vertical"
          className="mx-2 h-4 data-vertical:self-auto"
        />
        <h1 className="text-base font-medium">Documents</h1>
      </div>
    </header>
  )
}
