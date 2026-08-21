import { FileTable } from "@/components/tables/file/file-table";
import { FileTreeSideBar } from "@/components/file-tree-sidebar";
import { bucketsQueryOptions } from "@/lib/media-tree.queries";
import { useBucketStore } from "@/stores/bucket";
import {createFileRoute, redirect} from "@tanstack/react-router";
import UploadDialog from "@/components/upload/UploadDialog";
import * as React from 'react'
import {
  FileTreeSidebarProvider,
  Sidebar, SidebarInset,
} from "@/components/ui/sidebar";

export const Route = createFileRoute("/app/tree")({
  component: RouteComponent,
  loader: async ({ context: {auth, queryClient} }) => {
    await queryClient.ensureQueryData(bucketsQueryOptions());
  },
});

function RouteComponent() {
  const { openUploadDialog, setOpenUploadDialog } = useBucketStore();
  return (
      <FileTreeSidebarProvider
          style={
          {
              "--sidebar-width": "15rem",
              "--sidebar-width-mobile": "20rem",
          } as React.CSSProperties
      } className="">
        <div className="w-full h-full flex">
          <FileTreeSideBar className="overflow-y-auto" collapsible="none"
         variant="floating"/>

        <div className="flex-1 relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
          <FileTable />
          {openUploadDialog && (
              <UploadDialog onUploadComplete={() => setOpenUploadDialog(false)} />
          )}
        </div>
        </div>
      </FileTreeSidebarProvider>
  );
}
