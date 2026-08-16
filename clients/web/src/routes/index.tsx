import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import Navbar from "@/components/Navbar";
import UploadComponent from "@/components/upload/UploadComponent";
import MediaGrid from "@/components/media/MediaGrid";
import { listMedia } from "@/lib/api";
import { Media } from "@/types";
import { Upload, X, Filter } from "lucide-react";
import { useUserStore } from "@/stores/user.store";
import { createFileRoute, useRouter, redirect } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BucketTree, FolderNode, ListTree } from "@/components/ButcketTree";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchBuckets } from "@/lib/media-tree";
import { bucketsQueryOptions } from "@/lib/media-tree.queries";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useBuckets } from "@/hooks/use-bucket-tree";
import { Tree } from "react-arborist";
import { BucketInfo } from "@/types/bucket";

export const fetchBucketsQueryOption = () => {
  return queryOptions({
    queryKey: ["media-tree", "buckets"],
    queryFn: fetchBuckets,
    staleTime: 60_000,
  });
};

export const Route = createFileRoute("/")({
  component: Home,
  loader: async ({ context }) => {
    if (true) {
      redirect({ replace: true, to: "/login" });
    }
    context.queryClient.ensureQueryData(bucketsQueryOptions());
  },
});

function Home() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    fetUser,
  } = useUserStore();

  useEffect(() => {
    if (!user) {
      fetUser();
    }
  }, [user]);

  console.log("User", user);

  const { data: buckets, isLoading, isError } = useBuckets();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">components</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">ui</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>button.tsx</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          {buckets?.map((bucket) => (
            <Tree<BucketInfo>
              data={bucket}
              key={bucket.name}
              prefix=""
              name={bucket.name}
              depth={0}
              onSelect={(node) => {
                console.log("Onselect: ", node);
              }}
            />
          ))}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
