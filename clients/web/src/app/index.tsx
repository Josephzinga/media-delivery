import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import Navbar from "@/components/Navbar";
import UploadComponent from "@/components/upload/UploadComponent";
import MediaGrid from "@/components/media/MediaGrid";
import { listMedia } from "@/lib/api";
import { Media } from "@/types";
import { Upload, X, Filter } from "lucide-react";
import { useUserStore } from "@/store/user.store";
import { createFileRoute, useRouter, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { user, isLoading: authLoading, isAuthenticated } = useUserStore();
  const router = useRouter();
  const [medias, setMedias] = useState<Media[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUpload, setShowUpload] = useState("true" === "true");
  const [filter, setFilter] = useState<
    "all" | "video" | "audio" | "image" | "document"
  >("all");

  useEffect(() => {
    if (!isAuthenticated || !user) {
      console.log("isAuthenticated", isAuthenticated);
      redirect({ to: "/login" });
    } else {
      loadMedia();
    }
  }, [user, isAuthenticated]);

  async function loadMedia() {
    const data = await listMedia();
    if (data) setMedias(data.media);
  }
  const filteredMedias =
    filter === "all" ? medias : medias.filter((m) => m.type === filter);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Bibliotheque</h1>
            <p className="text-slate-400 text-sm mt-1">
              {medias.length} media{medias.length > 1 ? "s" : ""} au total
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filtres */}
            <div className="flex items-center bg-dark-800 border border-slate-700 rounded-lg p-1">
              {(["all", "video", "audio", "image"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                    filter === f
                      ? "bg-primary-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {f === "all" ? "Tout" : f}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowUpload(!showUpload)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {showUpload ? (
                <X className="w-4 h-4" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {showUpload ? "Fermer" : "Uploader"}
            </button>
          </div>
        </div>

        {/* Upload Panel */}
        {showUpload && (
          <div className="mb-8 bg-dark-800/50 border border-slate-700/50 rounded-2xl p-6">
            <UploadComponent
              onUploadComplete={() => {
                setShowUpload(false);
              }}
            />
          </div>
        )}

        {/* Media Grid */}
        <MediaGrid medias={filteredMedias} isLoading={isLoading} />
      </main>
    </div>
  );
}
