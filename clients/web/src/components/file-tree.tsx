import React, { useEffect, useMemo } from "react";
import { Search, FolderTree, LayoutGrid, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useBucketStore } from "@/stores/bucket-store";
import { FileTreeItem } from "./file-tree-item";
import type { TreeNode } from "@/types/bucket";

interface FileTreeProps {
  nodes: TreeNode[];
  bucketName: string;
  totalSize?: number;
  fileCount?: number;
  isLoading?: boolean;
  className?: string;
}

// Filtre récursif par nom
function filterNodes(nodes: TreeNode[], query: string): TreeNode[] {
  const q = query.toLowerCase();
  return nodes
    .map((node) => {
      const matches = node.name.toLowerCase().includes(q);
      const filteredChildren = node.children
        ? filterNodes(node.children, query)
        : [];

      if (matches || filteredChildren.length > 0) {
        return {
          ...node,
          children:
            filteredChildren.length > 0 ? filteredChildren : node.children,
        };
      }
      return null;
    })
    .filter(Boolean) as TreeNode[];
}

export function FileTree({
  nodes,
  bucketName,
  totalSize,
  fileCount,
  isLoading,
  className,
}: FileTreeProps) {
  const {
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    expandedNodes,
    expandNode,
  } = useBucketStore();

  // Auto-expand les dossiers parents des résultats de recherche
  useEffect(() => {
    if (searchQuery) {
      const expandMatches = (items: TreeNode[]) => {
        items.forEach((node) => {
          if (node.children) {
            const hasMatch = node.children.some(
              (c) =>
                c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (c.children &&
                  c.children.some((cc) =>
                    cc.name.toLowerCase().includes(searchQuery.toLowerCase()),
                  )),
            );
            if (hasMatch) expandNode(node.id);
            expandMatches(node.children);
          }
        });
      };
      expandMatches(nodes);
    }
  }, [searchQuery, nodes, expandNode]);

  const filteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return nodes;
    return filterNodes(nodes, searchQuery);
  }, [nodes, searchQuery]);

  const formatSize = (bytes?: number): string => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  if (isLoading) {
    return (
      <div
        className={cn(
          "flex h-full flex-col items-center justify-center gap-3",
          className,
        )}
      >
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Chargement de l'arborescence...
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-lg border bg-card",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 border-b px-3 py-2.5">
        <FolderTree className="h-4 w-4 text-blue-400" />
        <span className="text-sm font-medium">{bucketName}</span>
        <span className="ml-auto text-xs text-muted-foreground">
          {fileCount ?? 0} fichiers · {formatSize(totalSize)}
        </span>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher un fichier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 pl-7 text-xs"
          />
        </div>
        <div className="flex items-center rounded-md border">
          <Button
            variant={viewMode === "tree" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8 rounded-none rounded-l-md"
            onClick={() => setViewMode("tree")}
          >
            <FolderTree className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8 rounded-none rounded-r-md"
            onClick={() => setViewMode("grid")}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Tree content */}
      <div className="flex-1 overflow-y-auto py-1" role="tree">
        {filteredNodes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Search className="mb-2 h-8 w-8 opacity-30" />
            <p className="text-sm">Aucun fichier trouvé</p>
          </div>
        ) : (
          filteredNodes.map((node, idx) => (
            <FileTreeItem
              key={node.id}
              node={node}
              depth={0}
              isLast={idx === filteredNodes.length - 1}
              parentLines={[]}
            />
          ))
        )}
      </div>
    </div>
  );
}
