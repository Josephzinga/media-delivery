import { create } from "zustand";
import { ChildNode } from "@/types/bucket";

interface BucketState {
  selectedBucket: string | null;
  currentPath: string;
  currentChildren: ChildNode[];
  setSelectedBucket: (bucket: string) => void;
  setCurrentPath: (path: string) => void;
  setCurrentChildren: (children: ChildNode[]) => void;
  openUploadDialog: boolean
  setOpenUploadDialog: (open: boolean) => void
}

export const useBucketStore = create<BucketState>((set) => ({
  selectedBucket: null,
  currentPath: "",
  openUploadDialog: false,
  setOpenUploadDialog: (open) => set({ openUploadDialog: open }),
  currentChildren: [],
  setSelectedBucket: (bucket) => set({ selectedBucket: bucket, currentPath: "" }), // Reset path on bucket change
  setCurrentPath: (path) => set({ currentPath: path }),
  setCurrentChildren: (children) => set({ currentChildren: children }),
}));
