"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import Navbar from "@/components/Navbar";
import VideoPlayer from "@/components/player/VideoPlayer";
import {
  getMedia,
  getStreamInfo,
  getDownloadUrl,
  requestTranscode,
  getTranscodeStatus,
} from "@/lib/api";
import { Media } from "@/types";
import {
  ArrowLeft,
  Download,
  Film,
  HardDrive,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useUserStore } from "@/stores/user.store";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/media/$id")({
  component: MediaDetailPage,
});

function MediaDetailPage() {
  const { id } = Route.useParams();
  const { user, isLoading: authLoading } = useUserStore();
  const [media, setMedia] = useState<Media | null>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [transcodeStatus, setTranscodeStatus] = useState<string | null>(null);

  const loadMedia = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getMedia(id as string);
      setMedia(data);

      if (data.status === "ready" && data.type === "video") {
        try {
          const stream = await getStreamInfo(id as string);
          setStreamUrl(stream.stream_url);
        } catch {
          // Stream pas encore pret
        }
      }
    } catch (err: any) {
      setError(err.message || "Media non trouve");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = "/login";
      return;
    }
    if (user && id) {
      // Defer to avoid setting state synchronously inside effect which can
      // trigger cascading renders.
      const t = setTimeout(() => {
        loadMedia();
      }, 0);
      return () => clearTimeout(t);
    }
  }, [user, authLoading, id, loadMedia]);

  async function handleDownload() {
    try {
      const data = await getDownloadUrl(id as string);
      window.open(data.download_url, "_blank");
    } catch (err: any) {
      alert("Erreur: " + err.message);
    }
  }

  async function handleTranscode() {
    try {
      await requestTranscode(id as string);
      setTranscodeStatus("processing");
      // Poll status
      const interval = setInterval(async () => {
        try {
          const status = await getTranscodeStatus(id as string);
          setTranscodeStatus(status.status);
          if (status.status === "completed" || status.status === "error") {
            clearInterval(interval);
            if (status.status === "completed") loadMedia();
          }
        } catch {
          clearInterval(interval);
        }
      }, 3000);
    } catch (err: any) {
      alert("Erreur: " + err.message);
    }
  }

  function formatSize(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !media) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-white">
            {error || "Media introuvable"}
          </h2>
          <Link
            to="/"
            className="text-primary-400 hover:text-primary-300 mt-4 inline-block"
          >
            Retour a la bibliotheque
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Player */}
          <div className="lg:col-span-2 space-y-4">
            {media.type === "video" && streamUrl ? (
              <VideoPlayer src={streamUrl} title={media.title} />
            ) : media.type === "video" && media.status === "processing" ? (
              <div className="aspect-video bg-dark-800 border border-slate-700 rounded-xl flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary-400 animate-spin mb-3" />
                <p className="text-white font-medium">Traitement en cours...</p>
                <p className="text-sm text-slate-400 mt-1">
                  Le video sera disponible bientot
                </p>
              </div>
            ) : media.type === "video" &&
              media.status === "ready" &&
              !streamUrl ? (
              <div className="aspect-video bg-dark-800 border border-slate-700 rounded-xl flex flex-col items-center justify-center">
                <Film className="w-10 h-10 text-slate-600 mb-3" />
                <p className="text-white font-medium">Transcodage necessaire</p>
                <button
                  onClick={handleTranscode}
                  disabled={transcodeStatus === "processing"}
                  className="mt-3 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-600 text-white text-sm rounded-lg transition-colors"
                >
                  {transcodeStatus === "processing"
                    ? "Traitement..."
                    : "Lancer le transcodage"}
                </button>
              </div>
            ) : media.type === "image" && media.original_url ? (
              <div className="bg-dark-800 border border-slate-700 rounded-xl overflow-hidden">
                <img
                  src={`/api/media/${media.id}/download`}
                  alt={media.title}
                  className="w-full object-contain max-h-[600px]"
                />
              </div>
            ) : (
              <div className="aspect-video bg-dark-800 border border-slate-700 rounded-xl flex items-center justify-center">
                <Film className="w-12 h-12 text-slate-600" />
              </div>
            )}

            {/* Info */}
            <div className="bg-dark-800/50 border border-slate-700/50 rounded-xl p-6">
              <h1 className="text-xl font-bold text-white">{media.title}</h1>
              <p className="text-slate-400 mt-2">
                {media.description || "Aucune description"}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4" />
                  {formatSize(media.size)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {new Date(media.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="px-2 py-0.5 bg-slate-800 rounded text-xs capitalize">
                  {media.type}
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-dark-800/50 border border-slate-700/50 rounded-xl p-6">
              <h3 className="text-sm font-medium text-slate-300 mb-4">
                Actions
              </h3>
              <div className="space-y-3">
                <button
                  onClick={handleDownload}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Telecharger
                </button>

                {media.type === "video" &&
                  media.status === "ready" &&
                  !streamUrl && (
                    <button
                      onClick={handleTranscode}
                      disabled={transcodeStatus === "processing"}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      {transcodeStatus === "processing" ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Film className="w-4 h-4" />
                      )}
                      {transcodeStatus === "processing"
                        ? "Transcodage..."
                        : "Generer HLS"}
                    </button>
                  )}
              </div>
            </div>

            {/* Qualities */}
            {media.type === "video" && streamUrl && (
              <div className="bg-dark-800/50 border border-slate-700/50 rounded-xl p-6">
                <h3 className="text-sm font-medium text-slate-300 mb-3">
                  Qualites disponibles
                </h3>
                <div className="space-y-2">
                  {[
                    { label: "1080p HD", res: "1920x1080", bw: "4.5 Mbps" },
                    { label: "720p", res: "1280x720", bw: "2.5 Mbps" },
                    { label: "480p", res: "854x480", bw: "1.0 Mbps" },
                  ].map((q) => (
                    <div
                      key={q.label}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-slate-400">{q.label}</span>
                      <span className="text-slate-600 text-xs">{q.bw}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
