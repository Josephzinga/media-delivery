const API_URL = process.env.API_INTERNAL_URL ?? "http://localhost:4000/api";

/**
 * Client REST interne pour le site public.
 * Chaque type de contenu porte un tag de revalidation : quand l'ERP publie,
 * l'API appelle POST /api/revalidate { secret, tag } et la page se rafraîchit
 * immédiatement, sans rebuild.
 */
export async function apiGet<T>(
  path: string,
  tags: string[] = [],
  revalidate = 300,
): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { accept: "application/json" },
      next: { revalidate, tags },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null; // API indisponible => l'afficheur gère l'état vide
  }
}
import axios from "axios";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  withCredentials: true,
});
