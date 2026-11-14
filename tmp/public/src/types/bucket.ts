import {Media} from "@/types/index";


export interface TreeNode {
  id: string;
  name: string;
  type: "folder" | "file";
  size?: number;
  mimeType?: string;
  updatedAt?: string;
  children?: TreeNode[];
  metadata?: Record<string, unknown>;
}

export interface Bucket {
  id: string;
  name: string;
  totalSize: number;
  fileCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BucketTreeResponse {
  bucket: Bucket;
  tree: TreeNode[];
}
export interface BucketInfo {
  name: string;
  creationDate: string;
}

export interface ChildNode {
  id: string;
  name: string;
  prefix: string;
  isLeaf: boolean;
  size?: number;
  mimeType?: string;
  media?: Media | null;
}
