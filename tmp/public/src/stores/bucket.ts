import {create} from "zustand";
import {ChildNode} from "@/types/bucket";

interface BucketState {
  selectedBucket: string | null;
  showPreview: boolean;
  preview: ChildNode | null;
  setPreview: (object: ChildNode) => void;
  currentPath: string;
  currentChildren: ChildNode[];
  setSelectedBucket: (bucket: string) => void;
  setCurrentPath: (path: string) => void;
  setCurrentChildren: (children: ChildNode[]) => void;
  openUploadDialog: boolean
  setOpenUploadDialog: (open: boolean) => void
  setShowPreview: (show: boolean) => void
  setOpenStream: (open: boolean) => void
  openStream: boolean

}

export const useBucketStore = create<BucketState>((set) => ({
  showPreview: false,
  preview: null,
  selectedBucket: null,
  currentPath: "",
  openStream: false,
  openUploadDialog: false,
  setOpenUploadDialog: (open) => set({ openUploadDialog: open }),
  currentChildren: [],
  setSelectedBucket: (bucket) => set({ selectedBucket: bucket, currentPath: "" }), // Reset path on bucket change
  setCurrentPath: (path) => set({ currentPath: path }),
  setCurrentChildren: (children) => set({ currentChildren: children }),
  setPreview: (showPreview) => set({ preview: showPreview , showPreview: true}),
  setShowPreview: (show) => set({ showPreview: show}),
  setOpenStream: (openStream) => set({ openStream }),
}));
