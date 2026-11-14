import {useQuery, useSuspenseQuery} from "@tanstack/react-query";
import {bucketsQueryOptions, childrenQueryOptions,} from "@/lib/media-tree.queries";
import {usersQueryOptions} from "@/lib/clients.queries";
import {User} from "@/types";

export function useBuckets() {
  return useSuspenseQuery(bucketsQueryOptions());
}

// les enfants restent en useQuery classique (lazy, pas préchargés par le loader)
export function useChildren(bucket: string, prefix: string, enabled: boolean) {
  return useQuery({ ...childrenQueryOptions(bucket, prefix), enabled });
}

export function  useUsers(limit: number, pageSize: number, role?: User['role'], enabled?: boolean) {
   return useSuspenseQuery(usersQueryOptions(limit, pageSize, role, enabled))
}
