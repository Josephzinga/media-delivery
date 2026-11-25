"use client";

import {
  createColumnHelper,
  FlexRender,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import type { CmsService } from "@scom/shared";
import { CircleAlertIcon, Edit3, ImageIcon, Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ServiceStatusBadge } from "./service-status";

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, CmsService>();

interface ServicesTableProps {
  services: CmsService[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreate: () => void;
  onEdit: (service: CmsService) => void;
  onDelete: (service: CmsService) => void;
  deletingId: string | null;
}

export function ServicesTable({
  services,
  isLoading,
  isError,
  onRetry,
  onCreate,
  onEdit,
  onDelete,
  deletingId,
}: ServicesTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "cover",
          header: "Visuel",
          cell: ({ row }) => {
            const cover = row.original.cover;
            return cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover.url}
                alt={cover.alt ?? row.original.title}
                className="h-10 w-16 object-cover"
              />
            ) : (
              <div className="flex h-10 w-16 items-center justify-center bg-muted text-muted-foreground">
                <ImageIcon aria-hidden="true" className="size-4" />
              </div>
            );
          },
        }),
        columnHelper.accessor("title", {
          header: "Service",
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-medium text-foreground">
                {row.original.title}
              </span>
              {row.original.tagline ? (
                <span className="text-xs text-muted-foreground">
                  {row.original.tagline}
                </span>
              ) : null}
            </div>
          ),
        }),
        columnHelper.accessor("slug", {
          header: "Slug",
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Statut",
          cell: ({ getValue }) => <ServiceStatusBadge status={getValue()} />,
        }),
        columnHelper.accessor("sortOrder", {
          header: "Ordre",
          cell: ({ getValue }) => (
            <span className="tabular-nums text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const service = row.original;
            return (
              <div className="flex justify-end gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Modifier ${service.title}`}
                  onClick={() => onEdit(service)}
                >
                  <Edit3 />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Supprimer ${service.title}`}
                  disabled={deletingId === service.id}
                  onClick={() => onDelete(service)}
                >
                  <Trash2 />
                </Button>
              </div>
            );
          },
        }),
      ]),
    [deletingId, onDelete, onEdit],
  );

  const table = useTable({
    features,
    data: services,
    columns,
  });

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Impossible de charger les services</AlertTitle>
        <AlertDescription>
          <p>Vérifiez la connexion à l’API puis réessayez.</p>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Réessayer
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id} colSpan={header.colSpan}>
                {header.isPlaceholder ? null : (
                  <FlexRender header={header} />
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, rowIndex) => (
            <TableRow key={`skeleton-${rowIndex}`}>
              <TableCell>
                <Skeleton className="h-10 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-40" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-20" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-10" />
              </TableCell>
              <TableCell>
                <Skeleton className="ml-auto h-8 w-16" />
              </TableCell>
            </TableRow>
          ))
        ) : table.getRowModel().rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length}>
              <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                <p className="font-medium">Aucun service pour le moment.</p>
                <p className="text-sm text-muted-foreground">
                  Créez le premier domaine d’expertise à publier.
                </p>
                <Button type="button" onClick={onCreate}>
                  <Plus />
                  Nouveau service
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ) : (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getAllCells().map((cell) => (
                <TableCell key={cell.id}>
                  <FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
