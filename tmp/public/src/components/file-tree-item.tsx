import React, { memo } from "react";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  File,
  FileText,
  Image,
  Video,
  Music,
  Code,
  FileJson,
  FileSpreadsheet,
  FileArchive,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBucketStore } from "@/stores/bucket-store";
import type { TreeNode } from "@/types/bucket";

interface FileTreeItemProps {
  node: TreeNode;
  depth: number;
  isLast: boolean;
  parentLines: boolean[];
}

// Détecte l'icône en fonction de l'extension ou du mimeType
function getFileIcon(node: TreeNode) {
  const name = node.name.toLowerCase();
  const mime = node.mimeType?.toLowerCase() || "";

  if (mime.startsWith("image/"))
    return <Image className="h-4 w-4 text-purple-500" />;
  if (mime.startsWith("video/"))
    return <Video className="h-4 w-4 text-red-500" />;
  if (mime.startsWith("audio/"))
    return <Music className="h-4 w-4 text-pink-500" />;
  if (name.endsWith(".json"))
    return <FileJson className="h-4 w-4 text-yellow-500" />;
  if (name.endsWith(".csv") || name.endsWith(".xlsx"))
    return <FileSpreadsheet className="h-4 w-4 text-green-500" />;
  if (name.endsWith(".zip") || name.endsWith(".tar") || name.endsWith(".gz"))
    return <FileArchive className="h-4 w-4 text-orange-500" />;
  if (
    name.endsWith(".tsx") ||
    name.endsWith(".ts") ||
    name.endsWith(".js") ||
    name.endsWith(".jsx")
  )
    return <Code className="h-4 w-4 text-blue-400" />;
  if (name.endsWith(".md") || name.endsWith(".txt"))
    return <FileText className="h-4 w-4 text-gray-500" />;

  return <File className="h-4 w-4 text-gray-500" />;
}

function formatSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const FileTreeItem = memo(function FileTreeItem({
  node,
  depth,
  isLast,
  parentLines,
}: FileTreeItemProps) {
  const { selectedNode, setSelectedNode, expandedNodes, toggleNode } =
    useBucketStore();
  const isExpanded = expandedNodes.has(node.id);
  const isSelected = selectedNode?.id === node.id;
  const isFolder = node.type === "folder";
  const hasChildren = isFolder && (node.children?.length ?? 0) > 0;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNode(node);
    if (isFolder && hasChildren) {
      toggleNode(node.id);
    }
  };

  return (
    <div>
      {/* Ligne du nœud */}
      <div
        onClick={handleClick}
        className={cn(
          "group relative flex cursor-pointer items-center gap-1.5 py-1 pr-3 select-none",
          "transition-colors duration-100 hover:bg-accent/50",
          isSelected && "bg-accent/80 hover:bg-accent/80",
        )}
        style={{ paddingLeft: `${14 + depth * 20}px` }}
        role="treeitem"
        aria-expanded={isFolder ? isExpanded : undefined}
        aria-selected={isSelected}
      >
        {/* Lignes verticales de guidage */}
        {parentLines.map((isParentLast, i) => {
          const left = 14 + i * 20 + 6;
          return (
            <div
              key={i}
              className="absolute top-0 bottom-0 w-px bg-border/40"
              style={{
                left: `${left}px`,
                opacity: isParentLast ? 0 : 0.4,
              }}
            />
          );
        })}

        {/* Connecteur horizontal */}
        {depth > 0 && (
          <>
            <div
              className="absolute h-px w-2.5 bg-border/40"
              style={{
                left: `${14 + (depth - 1) * 20 + 6}px`,
                top: "14px",
              }}
            />
            {!isLast && (
              <div
                className="absolute w-px bg-border/40"
                style={{
                  left: `${14 + (depth - 1) * 20 + 6}px`,
                  top: "14px",
                  bottom: "0",
                }}
              />
            )}
          </>
        )}

        {/* Chevron */}
        <span className="relative z-10 inline-flex items-center">
          {isFolder && hasChildren ? (
            <span
              className={cn(
                "inline-flex h-4 w-4 items-center justify-center text-muted-foreground transition-transform duration-150",
                isExpanded && "rotate-90",
              )}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          ) : (
            <span className="inline-block h-4 w-4" />
          )}
        </span>

        {/* Icône */}
        <span className="relative z-10 inline-flex items-center">
          {isFolder ? (
            isExpanded ? (
              <FolderOpen className="h-4 w-4 text-blue-400" />
            ) : (
              <Folder className="h-4 w-4 text-blue-400" />
            )
          ) : (
            getFileIcon(node)
          )}
        </span>

        {/* Nom */}
        <span
          className={cn(
            "relative z-10 text-[13px] truncate",
            isSelected ? "font-medium text-foreground" : "text-foreground/90",
          )}
        >
          {node.name}
        </span>

        {/* Taille (fichiers uniquement) */}
        {node.size !== undefined && (
          <span className="relative z-10 ml-auto text-[11px] tabular-nums text-muted-foreground">
            {formatSize(node.size)}
          </span>
        )}
      </div>

      {/* Enfants */}
      {isFolder && isExpanded && node.children && (
        <div role="group">
          {node.children.map((child, idx) => (
            <FileTreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              isLast={idx === node.children!.length - 1}
              parentLines={[...parentLines, isLast]}
            />
          ))}
        </div>
      )}
    </div>
  );
});
