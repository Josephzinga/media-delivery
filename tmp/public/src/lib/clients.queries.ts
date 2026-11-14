import {queryOptions} from "@tanstack/react-query";
import {api, authService} from "@/lib/api";
import {StreamSession, User} from "@/types";
import {AxiosError} from "axios";
import {serialiseStream, serializeUser} from "@/utils/serializers";

export function usersQueryOptions(page: number, limit: number, role?: User['role'], enabled?: boolean) {
        return queryOptions({
            queryKey: [page, limit, role],
            queryFn: async () => {
                   const {data} = await api.get<{data: User[]}>(`/api/users?page=${page}&limit=${limit}&role=${role}`);
                   const users: User[] = []
                  if (data.data && data.data.length > 0) {
                      for (const user of data.data) {
                          users.push(serializeUser(user))
                      }
                  }
               return users;
            }
        })
}

export function meQueryOptions() {
    return queryOptions({
        queryKey: ["me"],
        queryFn: async () => {
               return serializeUser(await  authService.getMe())
        },

    })
}

export const streamQueryOptions = (mediaId: string) => {
    return queryOptions(
        {
            queryKey: ["steam", mediaId ],
            queryFn: async () => {
                const res = await api.get<StreamSession>(`/api/media/${mediaId}/stream`)
                return serialiseStream(res.data)
            }
        }
    )
}
