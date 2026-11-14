import { create } from "zustand";
import type { TreeNode } from "@/types/bucket";

interface BucketState {
  // Nœud actuellement sélectionné
  selectedNode: TreeNode | null;
  setSelectedNode: (node: TreeNode | null) => void;

  // Ensemble des IDs de dossiers ouverts
  expandedNodes: Set<string>;
  toggleNode: (nodeId: string) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  expandAll: () => void;
  collapseAll: () => void;

  // Recherche / filtre
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Vue (liste ou grille)
  viewMode: "tree" | "grid";
  setViewMode: (mode: "tree" | "grid") => void;
}

export const useBucketStore = create<BucketState>((set, get) => ({
  selectedNode: null,
  setSelectedNode: (node) => set({ selectedNode: node }),

  expandedNodes: new Set(),
  toggleNode: (nodeId) =>
    set((state) => {
      const next = new Set(state.expandedNodes);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return { expandedNodes: next };
    }),
  expandNode: (nodeId) =>
    set((state) => {
      const next = new Set(state.expandedNodes);
      next.add(nodeId);
      return { expandedNodes: next };
    }),
  collapseNode: (nodeId) =>
    set((state) => {
      const next = new Set(state.expandedNodes);
      next.delete(nodeId);
      return { expandedNodes: next };
    }),
  expandAll: () => {
    // À appeler après le chargement des données
    // On ne peut pas le faire ici sans les données
  },
  collapseAll: () => set({ expandedNodes: new Set() }),

  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  viewMode: "tree",
  setViewMode: (mode) => set({ viewMode: mode }),
}));
