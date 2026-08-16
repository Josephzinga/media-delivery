import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { BucketTreeResponse } from "@/types/bucket";
import { fetchBuckets, fetchChildren } from "@/lib/media-tree";
import {
  bucketsQueryOptions,
  childrenQueryOptions,
} from "@/lib/media-tree.queries";

const fetchBucketTree = async (
  bucketId: string,
): Promise<BucketTreeResponse> => {
  const { data } = await api.get<BucketTreeResponse>(
    `/buckets/${bucketId}/tree`,
  );
  return data;
};

export const bucketTreeQueryKey = (bucketId: string) =>
  ["bucket-tree", bucketId] as const;

export function useBuckets() {
  return useSuspenseQuery(bucketsQueryOptions());
}

// les enfants restent en useQuery classique (lazy, pas préchargés par le loader)
export function useChildren(bucket: string, prefix: string, enabled: boolean) {
  return useQuery({ ...childrenQueryOptions(bucket, prefix), enabled });
}
