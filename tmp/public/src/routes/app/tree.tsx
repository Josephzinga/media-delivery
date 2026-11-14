import {FileTable} from "@/components/tables/file/file-table";
import {FileTreeSideBar} from "@/components/file-tree-sidebar";
import {bucketsQueryOptions} from "@/lib/media-tree.queries";
import {useBucketStore} from "@/stores/bucket";
import {createFileRoute, useRouteContext,} from "@tanstack/react-router";
import UploadDialog from "@/components/upload/UploadDialog";
import * as React from "react";
import {FileTreeSidebarProvider,} from "@/components/ui/sidebar";
import {useIsMobile} from "@/hooks/use-mobile";
import {FileDrawer} from "@/components/tables/file/file-drawer";
import {PlayerDialog} from "@/components/player/player-dialog";

export const Route = createFileRoute("/app/tree")({
  component: RouteComponent,
  beforeLoad: async ({ context: { auth } }) => {
    if (!auth.user) {
      const user = await auth.fetchUser();
      if (user) {
        auth.setUser(user);
        auth.setIsAuthenticated(true);
      }
    }
  },
  loader: async ({ context: { auth, queryClient } }) => {
    await queryClient.ensureQueryData(bucketsQueryOptions());
  },
});

function RouteComponent() {
  const context = useRouteContext({ from: "__root__" });
  const {
    openUploadDialog,
    setOpenUploadDialog,
    showPreview,
    setShowPreview,
    preview,
      openStream,
      setOpenStream,
  } = useBucketStore();
  const isMobile = useIsMobile();

  return (
    <FileTreeSidebarProvider
      style={
        {
          "--sidebar-width": "15rem",
          "--sidebar-width-mobile": "20rem",
        } as React.CSSProperties
      }
      className="ml-20"
    >
      <div className="w-full h-full flex">
        <FileTreeSideBar
          className="overflow-y-auto z-30"
          collapsible="none"
          variant="floating"
        />

        <div className="flex-1 relative flex flex-col gap-4 overflow-auto p-2 ms:p-4 lg:p-5">
          <FileTable />
          {openUploadDialog && (
            <UploadDialog onUploadComplete={() => setOpenUploadDialog(false)} />
          )}
          {showPreview && (
            <FileDrawer/>
          )}

          {openStream &&  <PlayerDialog open={openStream} setOpen={setOpenStream} />}
        </div>
      </div>
    </FileTreeSidebarProvider>
  );
}
