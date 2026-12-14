"use client";

import { tableFeatures } from "@tanstack/react-table";
import type { CmsPage } from "@scom/shared";
import { useMemo } from "react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { AppDataTable } from "@/components/app-data-table";
import { createPageColumns } from "./column";

export type PageFeatures = ReturnType<typeof tableFeatures>;

interface PageDataTableProps {
  pages: CmsPage[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreate: () => void;
  onEdit: (page: CmsPage) => void;
  onDelete: (page: CmsPage) => void;
  deletingId: string | null;
}

export default function PageDataTable({
  pages,
  isLoading,
  isError,
  onRetry,
  onCreate,
  onEdit,
  onDelete,
  deletingId,
}: PageDataTableProps) {
  const columns = useMemo(
    () => createPageColumns({ onEdit, onDelete, deletingId }),
    [deletingId, onDelete, onEdit],
  );

  return (
    <AppDataTable
      data={pages}
      columns={columns}
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      emptyComponent={
        <EmptyPages onCreate={onCreate} />
      }
    />
  );
}

function EmptyPages({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Aucune page trouvée</EmptyTitle>
          <EmptyDescription>
            Créez une page pour la publier sur le site public.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button" onClick={onCreate}>
            Créer une nouvelle page
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
