import { useState } from "react";
import {
  Folder,
  FolderOpen,
  FileVideo,
  FileImage,
  FileText,
  FileArchive,
  File as FileIcon,
  ChevronRight,
  Loader2,
  Database,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuckets, useChildren } from "@/hooks/use-bucket-tree";
import { BucketInfo, ChildNode } from "@/types/bucket";
import { Button } from "./ui/button";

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

// --- Noeud "dossier" (bucket ou prefix) qui charge ses enfants au clic ---

interface FolderNodeProps {
  bucket: string;
  prefix: string;
  name: string;
  depth: number;
  onSelectFile?: (node: ChildNode) => void;
}
export function FolderNode({
  bucket,
  prefix,
  name,
  depth,
  onSelectFile,
}: FolderNodeProps) {
  const [open, setOpen] = useState(false);
  const {
    data: children,
    isLoading,
    isError,
  } = useChildren(bucket, prefix, open);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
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
          {!isLoading && children?.length === 0 && (
            <p className="px-3 py-1.5 text-xs text-slate-500 italic">
              Dossier vide
            </p>
          )}
          {children?.map((child) =>
            child.isLeaf ? (
              <FileRow
                key={child.id}
                node={child}
                depth={depth + 1}
                onSelect={onSelectFile}
              />
            ) : (
              <FolderNode
                key={child.id}
                bucket={bucket}
                prefix={child.prefix}
                name={child.name}
                depth={depth + 1}
                onSelectFile={onSelectFile}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}

// --- Ligne fichier ---

function FileRow({
  node,
  depth,
  onSelect,
}: {
  node: ChildNode;
  depth: number;
  onSelect?: (node: ChildNode) => void;
}) {
  const { Icon, color } = fileIcon(node.mimeType);
  return (
    <button
      onClick={() => onSelect?.(node)}
      className="group flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm text-slate-300 hover:bg-white/5 transition-colors"
      style={{ paddingLeft: `${depth * 16 + 8}px` }}
    >
      <span className="w-[14px] shrink-0" />
      <Icon size={15} className={cn("shrink-0", color)} />
      <span className="truncate text-slate-300 group-hover:text-white">
        {node.name}
      </span>
      <span className="ml-auto shrink-0 font-mono text-[11px] text-slate-500">
        {formatSize(node.size)}
      </span>
    </button>
  );
}

// --- Racine : liste des buckets ---

export function BucketTree({
  onSelectFile,
}: {
  onSelectFile?: (node: ChildNode) => void;
}) {
  const { data: buckets, isError, isLoading } = useBuckets();

  return (
    <div className="w-full rounded-r-xl bg-background shadow-xl">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <Database size={16} className="text-amber-400" />
        <h3 className="text-sm font-semibold tracking-wide text-slate-200">
          Bibliothèque média
        </h3>
      </div>

      <div className=" overflow-y-auto p-2">
        {isLoading && (
          <div className="flex items-center gap-2 px-3 py-4 text-sm text-slate-500">
            <Loader2 size={14} className="animate-spin" />
            Chargement des buckets…
          </div>
        )}
        {isError && (
          <p className="px-3 py-4 text-sm text-rose-400">
            Impossible de charger les buckets.
          </p>
        )}
        {buckets?.map((bucket) => (
          <FolderNode
            key={bucket.name}
            bucket={bucket.name}
            prefix=""
            name={bucket.name}
            depth={0}
            onSelectFile={onSelectFile}
          />
        ))}
      </div>
    </div>
  );
}

export function ListTree({
  bucket,
  prefix,
  name,
  depth,
  onSelectFile,
}: FolderNodeProps) {
  const [open, setOpen] = useState(false);
  const {
    data: children,
    isLoading,
    isError,
  } = useChildren(bucket, prefix, open);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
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
    </div>
  );
}
