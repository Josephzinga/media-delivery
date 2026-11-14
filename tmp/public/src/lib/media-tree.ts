import { BucketInfo, ChildNode } from "@/types/bucket";
import { api } from "./api";

export async function fetchBuckets(): Promise<BucketInfo[]> {
  const { data } = await api.get<BucketInfo[]>("/admin/buckets");
  return data;
}

export async function fetchChildren(
  bucket: string,
  prefix: string,
): Promise<ChildNode[]> {
  const { data } = await api.get<ChildNode[]>(`/buckets/${bucket}/children`, {
    params: { prefix },
  });
  return data;
}
