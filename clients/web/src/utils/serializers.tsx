import {StreamSession, User} from "@/types";

export const serializeUser = (user: any): User => {
  return {
    active: user.active,
    email: user?.email,
    phoneNumber: user?.phone_number,
    fullName: user.full_name,
    role: user.role,
    updatedAt: new Date(user?.updated_at),
    createdAt: new Date(user?.created_at),
  } as User;
};

export const serialiseStream = (data: any) => {
  return {
    streamUrl: data?.stream_url,
    type: data?.type,
    qualities: data?.qualities,
  } as StreamSession
}
