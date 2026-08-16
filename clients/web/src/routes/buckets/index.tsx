import { createFileRoute, Link } from '@tanstack/react-router';
import { Folder, Plus } from 'lucide-react';

export const Route = createFileRoute('/buckets/')({
  component: BucketsListPage,
});

const mockBuckets = [
  { id: 'bucket-1', name: 'mon-bucket-prod', files: 847, size: 1289472912 },
  { id: 'bucket-2', name: 'archives-2024', files: 12403, size: 45234567890 },
  { id: 'bucket-3', name: 'media-dev', files: 142, size: 456789012 },
];

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function BucketsListPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mes Buckets</h1>
        <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Nouveau bucket
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockBuckets.map((bucket) => (
          <Link
            key={bucket.id}
            to="/buckets/$bucketId"
            params={{ bucketId: bucket.id }}
            className="group rounded-lg border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/50"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-blue-500/10 p-2.5">
                <Folder className="h-5 w-5 text-blue-500" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-medium group-hover:text-primary">{bucket.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {bucket.files.toLocaleString('fr-FR')} fichiers · {formatSize(bucket.size)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
