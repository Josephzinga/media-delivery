import {useEffect, useState} from "react";
import {
  ChevronRight,
  File as FileIcon,
  FileArchive,
  FileImage,
  FileText,
  FileVideo,
  Folder,
  FolderOpen,
  Loader2,
} from "lucide-react";
import {cn} from "@/lib/utils";
import {useBuckets, useChildren} from "@/hooks/query-client";
import {useBucketStore} from "@/stores/bucket";
import {SidebarMenuItem} from "@/components/ui/sidebar";

// --- Fonctions utilitaires (inchangées) ---
function formatSize(bytes?: number) {
  if (!bytes) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let i = 0;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function fileIcon(mimeType?: string) {
  if (!mimeType) return { Icon: FileIcon, color: "text-slate-400" };
  if (mimeType.startsWith("video/"))
    return { Icon: FileVideo, color: "text-sky-400" };
  if (mimeType.startsWith("image/"))
    return { Icon: FileImage, color: "text-emerald-400" };
  if (mimeType === "application/pdf")
    return { Icon: FileText, color: "text-rose-400" };
  if (mimeType.includes("zip") || mimeType.includes("rar"))
    return { Icon: FileArchive, color: "text-violet-400" };
  return { Icon: FileIcon, color: "text-slate-400" };
}

// --- NOUVEAU : Arborescence de dossiers pour la barre latérale ---
export function BucketFolderTree() {
  const { data: buckets, isError, isLoading } = useBuckets();
  const { setSelectedBucket, setCurrentPath } = useBucketStore();

  const handleSelectFolder = (bucket: string, prefix: string) => {
    setSelectedBucket(bucket);
    setCurrentPath(prefix);
  };

  return (
    <SidebarMenuItem className="w-full">
      <div className="overflow-y-auto">
        {isLoading && (
          <div className="flex items-center gap-2 px-3 py-4 text-sm text-slate-500">
            <Loader2 size={14} className="animate-spin" />
            Chargement...
          </div>
        )}
        {isError && (
          <p className="px-3 py-4 text-sm text-rose-400">
            Erreur de chargement.
          </p>
        )}
        {buckets?.map((bucket) => (
          <FolderOnlyNode
            key={bucket.name}
            bucket={bucket.name}
            prefix=""
            name={bucket.name}
            depth={0}
            onSelectFolder={handleSelectFolder}
          />
        ))}
      </div>
    </SidebarMenuItem>
  );
}

// --- NOUVEAU : Noeud de dossier qui n'affiche que les sous-dossiers ---
interface FolderOnlyNodeProps {
  bucket: string;
  prefix: string;
  name: string;
  depth: number;
  onSelectFolder: (bucket: string, prefix: string) => void;
}

export function FolderOnlyNode({
  bucket,
  prefix,
  name,
  depth,
  onSelectFolder,
}: FolderOnlyNodeProps) {
  const [open, setOpen] = useState(false);
  const setCurrentChildren = useBucketStore((s) => s.setCurrentChildren);
  const {
    data: children,
    isLoading,
    isError,
  } = useChildren(bucket, prefix, open);

  // Mettre à jour le store quand les enfants sont chargés
  useEffect(() => {
    if (open && children) {
      setCurrentChildren(children);
    }
  }, [open, children, setCurrentChildren]);

  const handleClick = () => {
    setOpen((v) => !v);
    onSelectFolder(bucket, prefix);
  };

  return (
    <div className="">
      <button
        onClick={handleClick}
        className={cn(
          "group flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm",
          "text-slate-300 hover:bg-white/5 transition-colors",
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <ChevronRight
          size={14}
          strokeWidth={2.5}
          className={cn(
            "shrink-0 text-slate-500 transition-transform duration-200",
            open && "rotate-90 text-amber-400",
          )}
        />
        {open ? (
          <FolderOpen size={16} className="shrink-0 text-amber-400" />
        ) : (
          <Folder size={16} className="shrink-0 text-amber-500/80" />
        )}
        <span className="truncate font-medium text-slate-200 group-hover:text-white">
          {name}
        </span>
        {isLoading && (
          <Loader2
            size={13}
            className="ml-auto shrink-0 animate-spin text-amber-400"
          />
        )}
      </button>

      {open && (
        <div
          className="border-l border-white/5"
          style={{ marginLeft: `${depth * 16 + 17}px` }}
        >
          {isError && (
            <p className="px-3 py-1.5 text-xs text-rose-400">
              Erreur de chargement.
            </p>
          )}
          {children
            ?.filter((child) => !child.isLeaf) // On ne garde que les dossiers
            .map((child) => (
              <FolderOnlyNode
                key={child.id}
                bucket={bucket}
                prefix={child.prefix}
                name={child.name}
                depth={depth + 1}
                onSelectFolder={onSelectFolder}
              />
            ))}
        </div>
      )}
    </div>
  );
}
