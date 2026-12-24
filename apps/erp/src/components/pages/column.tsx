"use client";

import type { CmsPage } from "@scom/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit3, List, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ServiceStatusBadge } from "@/components/services/service-status";
import type { PageFeatures } from "./data-table";

interface PageColumnsOptions {
  onEdit: (page: CmsPage) => void;
  onDelete: (page: CmsPage) => void;
  deletingId: string | null;
}

export function createPageColumns({
  onEdit,
  onDelete,
  deletingId,
}: PageColumnsOptions): ColumnDef<PageFeatures, CmsPage>[] {
  return [
    {
      accessorKey: "title",
      header: "Titre",
      cell: ({ row }) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">{row.original.title}</span>
          <span className="text-muted-foreground text-xs">
            {row.original.body.title}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "slug",
      header: "Slug",
      cell: ({ getValue }) => (
        <span className="text-muted-foreground font-mono text-xs">
          {getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => <ServiceStatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label={`Gérer les éléments de ${row.original.title}`}
          >
            <Link href={`/cms/pages/${row.original.slug}`}>
              <List />
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Modifier ${row.original.title}`}
            onClick={() => onEdit(row.original)}
          >
            <Edit3 />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Supprimer ${row.original.title}`}
            disabled={deletingId === row.original.id}
            onClick={() => onDelete(row.original)}
          >
            <Trash2Icon />
          </Button>
        </div>
      ),
    },
  ];
}
