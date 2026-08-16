import { createFileRoute } from "@tanstack/react-router";
import { useBucketTree } from "@/hooks/use-bucket-tree";
import { FileTree } from "@/components/file-tree";
import { useBucketStore } from "@/stores/bucket-store";
import { useEffect } from "react";

export const Route = createFileRoute("/buckets/$bucketId")({
  component: BucketDetailPage,
});

function BucketDetailPage() {
  const { bucketId } = Route.useParams();
  const { data, isLoading, error } = useBucketTree(bucketId);
  const { setSelectedNode } = useBucketStore();

  // Reset sélection au changement de bucket
  useEffect(() => {
    setSelectedNode(null);
  }, [bucketId, setSelectedNode]);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-6 text-center">
          <h3 className="text-lg font-medium text-destructive">
            Erreur de chargement
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Impossible de charger le bucket"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-4 p-4">
      {/* Sidebar — File Tree */}
      <aside className="w-80 shrink-0">
        <FileTree
          nodes={data?.tree ?? []}
          bucketName={data?.bucket.name ?? bucketId}
          totalSize={data?.bucket.totalSize}
          fileCount={data?.bucket.fileCount}
          isLoading={isLoading}
          className="h-[calc(100vh-120px)]"
        />
      </aside>

      {/* Main content — Preview / Détails */}
      <main className="flex-1 rounded-lg border bg-card p-6">
        <FilePreview />
      </main>
    </div>
  );
}

// Composant de preview (placeholder — à enrichir selon tes besoins)
function FilePreview() {
  const { selectedNode } = useBucketStore();

  if (!selectedNode) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
        <svg
          className="mb-4 h-16 w-16 opacity-20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <polyline points="13 2 13 9 20 9" />
        </svg>
        <p className="text-sm">Sélectionnez un fichier pour voir les détails</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-semibold">{selectedNode.name}</h2>
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium uppercase text-secondary-foreground">
          {selectedNode.type}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="rounded-lg border p-3">
          <p className="text-muted-foreground">ID</p>
          <p className="font-mono text-xs">{selectedNode.id}</p>
        </div>
        {selectedNode.size !== undefined && (
          <div className="rounded-lg border p-3">
            <p className="text-muted-foreground">Taille</p>
            <p>{(selectedNode.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        )}
        {selectedNode.mimeType && (
          <div className="rounded-lg border p-3">
            <p className="text-muted-foreground">Type MIME</p>
            <p>{selectedNode.mimeType}</p>
          </div>
        )}
        {selectedNode.updatedAt && (
          <div className="rounded-lg border p-3">
            <p className="text-muted-foreground">Modifié le</p>
            <p>{new Date(selectedNode.updatedAt).toLocaleString("fr-FR")}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4">
        <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Télécharger
        </button>
        <button className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent">
          Partager
        </button>
        <button className="rounded-md border px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/5">
          Supprimer
        </button>
      </div>
    </div>
  );
}
