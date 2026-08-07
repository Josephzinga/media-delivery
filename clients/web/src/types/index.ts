export interface User {
  id: string;
  email: string | null;
  fullName: string;
  role: 'admin' | 'staff' | 'client';
  phoneNumber: string | null;
  profile: Profile | null
}
export interface Profile {
  id : string;
  firstName: string;
  lastName: string;
  bio: string | null;
  avatarUrl: string | null;
  address: string
}
export interface Media {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'audio' | 'image' | 'document';
  status: 'uploading' | 'processing' | 'ready' | 'error';
  size: number;
  mime_type: string;
  original_url: string;
  hls_path?: string;
  thumbnail?: string;
  duration?: number;
  owner_id: string;
  project_id?: string;
  created_at: string;
}

export interface UploadSession {
  upload_id: string;
  chunk_size: number;
  total_chunks: number;
}

export interface AuthResponse {
  message: string;
  user: User;
}
