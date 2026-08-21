// lib/api/media-tree.queries.ts
import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { BucketInfo, ChildNode } from "@/types/bucket";

export const mediaTreeKeys = {
  all: ["media-tree"] as const,
  buckets: () => [...mediaTreeKeys.all, "buckets"] as const,
  children: (bucket: string, prefix: string) =>
    [...mediaTreeKeys.all, "children", bucket, prefix] as const,
};

export function bucketsQueryOptions() {
  return queryOptions({
    queryKey: mediaTreeKeys.buckets(),
    queryFn: async () => {
      try {
        const res = await api.get<{ data: BucketInfo[] }>("/api/buckets");

        return res.data?.data;
      } catch (err) {
        throw new Error("Erreur lors le récupération des buckets.");
      }
    },
    staleTime: 60_000,
  });
}

export function childrenQueryOptions(bucket: string, prefix: string) {
  return queryOptions({
    queryKey: mediaTreeKeys.children(bucket, prefix),
    queryFn: async () => {
      const { data } = await api.get<ChildNode[]>(
        `/api/buckets/${bucket}/objects`,
        { params: { prefix } },
      );
      return data;
    },
    staleTime: 30_000,
  });
}
