"use client";

import {
  createColumnHelper,
  FlexRender,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {CircleAlertIcon, Edit3, ImageIcon, PaperclipIcon, Plus, Trash2Icon} from "lucide-react";
import { useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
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
import {
  formatDate,
  TENDER_TYPE_LABELS,
  type CmsTender,
} from "@/lib/tenders";
import { TenderStatusBadge } from "./tender-status";
import Image from "next/image"

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, CmsTender>();

interface TenderTableProps {
  tenders: CmsTender[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreate: () => void;
  onEdit: (tender: CmsTender) => void;
  onDelete: (tender: CmsTender) => void;
  deletingId: string | null;
}

export function TenderTable({
  tenders,
  isLoading,
  isError,
  onRetry,
  onCreate,
  onEdit,
  onDelete,
  deletingId,
}: TenderTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "cover",
          header: "Visuel",
          cell: ({ row }) => {
            const firstMedia = row.original.attachments?.[0]?.media

            return firstMedia ? (
              <Image
                alt={firstMedia?.alt ?? row.original.title}
                src={firstMedia?.url}
                height={40}
                width={40}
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
          header: "Appel d’offres",
          cell: ({ row }) => {
            return (

            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-foreground truncate font-medium">
                {row.original.title}
              </span>
              <span className="text-muted-foreground text-xs">
                {TENDER_TYPE_LABELS[row.original.type]}
                {row.original.reference ? ` · ${row.original.reference}` : ""}
              </span>
            </div>)
          },
        }),
        columnHelper.accessor("issuer", {
          header: "Organisme",
          cell: ({ getValue }) => (
            <span className="truncate text-sm">{getValue()}</span>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Statut",
          cell: ({ getValue }) => <TenderStatusBadge status={getValue()} />,
        }),
        columnHelper.accessor("deadline", {
          header: "Date limite",
          cell: ({ getValue }) => (
            <span className="text-muted-foreground text-sm tabular-nums">
              {formatDate(getValue())}
            </span>
          ),
        }),
        columnHelper.display({
          id: "attachments",
          header: "Pièces jointes",
          cell: ({ row }) => (
            <span className="text-muted-foreground flex items-center gap-1 text-sm tabular-nums">
              <PaperclipIcon aria-hidden="true" className="size-4" />
              {row.original.attachments.length}
            </span>
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const tender = row.original;
            return (
              <div className="flex justify-end gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Modifier ${tender.title}`}
                  onClick={() => onEdit(tender)}
                >
                  <Edit3 />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Supprimer ${tender.title}`}
                  disabled={deletingId === tender.id}
                  onClick={() => onDelete(tender)}
                >
                  <Trash2Icon />
                </Button>
              </div>
            );
          },
        }),
      ]),
    [deletingId, onDelete, onEdit],
  );

  const table = useTable({ features, data: tenders, columns });

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Impossible de charger les appels d’offres</AlertTitle>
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
                {header.isPlaceholder ? null : <FlexRender header={header} />}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <TableRow key={`skeleton-${index}`}>
              <TableCell>
                <Skeleton className="h-4 w-48" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-32" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-20" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-12" />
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
                <p className="font-medium">Aucun appel d’offres pour le moment.</p>
                <p className="text-muted-foreground text-sm">
                  Créez le premier appel d’offres à publier sur le site.
                </p>
                <Button type="button" onClick={onCreate}>
                  <Plus />
                  Nouvel appel d’offres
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
