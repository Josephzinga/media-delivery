import axios, { AxiosInstance } from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

function getToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token");
  }
  return null;
}

async function fetchWithAuth(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }

  return res;
}

// ==================== AUTH ====================

export class AuthService {
  constructor(private api: AxiosInstance) {}

  async login(identifier: string, password: string) {
    const res = await this.api.post("/api/auth/login", {
      identifier,
      password,
    });
    return res.data;
  }
  async register(
    email: string | null,
    password: string,
    name: string,
    phoneNumber: string | null,
    role: string,
  ) {
    const res = await this.api.post("/api/auth/register", {
      email,
      password,
      full_name: name,
      phone_number: phoneNumber,
      role,
    });
    return res.data;
  }

  logout() {}

  async getMe() {
    const res = await this.api.get("/api/me");
    if (!res.data) throw new Error("Erreur de get me");
    return res.data;
  }
}
export const authservice = new AuthService(api);

// ==================== MEDIA ====================
export async function listMedia(page = 1, limit = 20) {
  const res = await api.get(`/api/media?page=${page}&limit=${limit}`);
  return res.data;
}

export async function getMedia(id: string) {
  const res = await fetchWithAuth(`/api/media/${id}`);
  if (!res.ok) throw new Error("Media non trouve");
  return res.json();
}

export async function createMedia(
  title: string,
  description: string,
  type: string,
) {
  const res = await api.post("/api/media", {
    title,
    description,
    media_type: type,
  });
  return res.data;
}

export async function deleteMedia(id: string) {
  const res = await api.delete(`/api/media/${id}`);
  if (!res.data) throw new Error("Erreur suppression");
  return res.data;
}

// ==================== STREAMING ====================
export async function getStreamInfo(id: string) {
  const res = await api.get(`/api/media/${id}/stream`);
  if (!res.data) throw new Error("Stream non disponible");
  return res.data;
}

export async function getDownloadUrl(id: string) {
  const res = await api.get(`/api/media/${id}/download`);
  if (!res.data) throw new Error("Download non disponible");
  return res.data;
}

// ==================== UPLOAD ====================
export async function initUpload(
  fileName: string,
  totalSize: number,
  mimeType: string,
  mediaId: string,
) {
  const res = await api.post("/api/upload/init", {
    file_name: fileName,
    total_size: totalSize,
    mime_type: mimeType,
    media_id: mediaId,
  });
  if (!res.data) throw new Error("Erreur init upload");
  return res.data;
}

export async function uploadChunk(
  uploadId: string,
  chunkIndex: number,
  chunk: Blob,
) {
  const formData = new FormData();
  formData.append("chunk_index", String(chunkIndex));
  formData.append("chunk", chunk);

  const res = await fetch(`${API_BASE}/api/upload/chunk/${uploadId}`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Erreur envoi chunk");
  return res.json();
}

export async function completeUpload(uploadId: string) {
  const res = await api.post(`/api/upload/complete/${uploadId}`);
  if (!res.data) throw new Error("Erreur finalisation upload");
  return res.data;
}

// ==================== TRANSCODE ====================
export async function requestTranscode(id: string) {
  const res = await api.post(`/api/media/${id}/transcode`);
  if (!res.data) throw new Error("Erreur transcodage");
  return res.data;
}

export async function getTranscodeStatus(id: string) {
  const res = await api.get(`/api/media/${id}/transcode/status`);
  if (!res.data) throw new Error("Statut inconnu");
  return res.data;
}
