import { useBucketStore } from "@/stores/bucket";
import { useQueryClient } from "@tanstack/react-query";
import { mediaTreeKeys } from "@/lib/media-tree.queries";
import { Button } from "@/components/ui/button";
import {ChevronLeft, ChevronRight, RefreshCw, SidebarIcon, Upload} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {SidebarTrigger, useFileTreeSidebar, useSidebar} from "@/components/ui/sidebar";

export const FileTableHeader = () => {

  const { selectedBucket, currentPath, setCurrentPath, setOpenUploadDialog, openUploadDialog } = useBucketStore();
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    if (selectedBucket) {
      queryClient.invalidateQueries({
        queryKey: mediaTreeKeys.children(selectedBucket, currentPath),
      });
    }
  };

  const pathSegments = currentPath.split("/").filter(Boolean);

  const handlePathClick = (index: number) => {
    const newPath = pathSegments.slice(0, index + 1).join("/");
    setCurrentPath(newPath);
  };
  const {setOpen, setOpenMobile} = useFileTreeSidebar()
  return (
    <section className="h-20 flex items-center px-4 bg-gray-900 rounded-lg">
      <div className="flex items-center justify-between gap-2 pr-2">
       <Button variant="ghost" onClick={() => setOpen(!open)}>
         <SidebarIcon/>
       </Button>
          <Button variant="outline" className="w-12">
              <ChevronLeft/>
          </Button>
      </div>
      <div className="flex justify-between items-center w-full">
        {selectedBucket && (
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink onClick={() => setCurrentPath("")}>
                  {selectedBucket}
                </BreadcrumbLink>
              </BreadcrumbItem>
              {pathSegments.map((segment, index) => (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink onClick={() => handlePathClick(index)}>
                      {segment}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button size="sm" onClick={() => setOpenUploadDialog(true)}>
          <Upload className="h-4 w-4 mr-2" />
          Uploader
        </Button>
      </div>
    </section>
  );
};
