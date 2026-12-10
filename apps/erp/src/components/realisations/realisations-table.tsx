"use client";

import { createColumnHelper, tableFeatures } from "@tanstack/react-table";
import type { CmsRealisation, PublishStatus } from "@scom/shared";
import { Edit3, ImageIcon, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AppDataTable } from "@/components/app-data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { quickUpdateRealisation } from "@/lib/realisations";
import { ServiceStatusSelect } from "@/components/services/service-status";
import { toast } from "@/components/ui/toast";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { ArrowUpRightIcon } from "lucide-react";

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, CmsRealisation>();

interface RealisationsTableProps {
  realisations: CmsRealisation[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreate: () => void;
  onEdit: (realisation: CmsRealisation) => void;
  onDelete: (realisation: CmsRealisation) => void;
  deletingId: string | null;
}

function SortOrderInput({
  realisation,
  disabled,
}: {
  realisation: CmsRealisation;
  disabled: boolean;
}) {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(String(realisation.sortOrder));
  const [isSaving, setIsSaving] = useState(false);

  async function commit() {
    const next = Number(value);
    if (!Number.isInteger(next) || next < 0 || next > 10_000) {
      setValue(String(realisation.sortOrder));
      return;
    }
    if (next === realisation.sortOrder) return;

    setIsSaving(true);
    try {
      await quickUpdateRealisation(realisation.id, { sortOrder: next });
      await queryClient.invalidateQueries({ queryKey: ["realisations"] });
    } catch {
      setValue(String(realisation.sortOrder));
      toast.add({
        title: "Erreur",
        description: "Impossible de mettre à jour l’ordre d’affichage.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Input
      type="number"
      min={0}
      max={10_000}
      className="h-8 w-24"
      value={value}
      disabled={disabled || isSaving}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => void commit()}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          void commit();
        }
      }}
      aria-label={`Ordre d’affichage pour ${realisation.title}`}
    />
  );
}

function StatusQuickSelect({
  realisation,
  disabled,
}: {
  realisation: CmsRealisation;
  disabled: boolean;
}) {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(status: PublishStatus) {
    if (status === realisation.status) return;
    setIsSaving(true);
    try {
      await quickUpdateRealisation(realisation.id, { status });
      await queryClient.invalidateQueries({ queryKey: ["realisations"] });
    } catch {
      toast.add({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="w-44">
      <ServiceStatusSelect
        value={realisation.status}
        onValueChange={(status) => void handleChange(status)}
        disabled={disabled || isSaving}
      />
    </div>
  );
}

export function RealisationsTable({
  realisations,
  isLoading,
  isError,
  onRetry,
  onCreate,
  onEdit,
  onDelete,
  deletingId,
}: RealisationsTableProps) {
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
          header: "Réalisation",
          cell: ({ row }) => (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-medium text-foreground">
                {row.original.title}
              </span>
              {row.original.clientName ? (
                <span className="text-xs text-muted-foreground">
                  {row.original.clientName}
                </span>
              ) : null}
            </div>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Statut",
          cell: ({ row }) => (
            <StatusQuickSelect
              realisation={row.original}
              disabled={deletingId === row.original.id}
            />
          ),
        }),
        columnHelper.accessor("sortOrder", {
          header: "Ordre",
          cell: ({ row }) => (
            <SortOrderInput
              key={`${row.original.id}-${row.original.sortOrder}`}
              realisation={row.original}
              disabled={deletingId === row.original.id}
            />
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const realisation = row.original;
            return (
              <div className="flex justify-end gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Modifier ${realisation.title}`}
                  onClick={() => onEdit(realisation)}
                >
                  <Edit3 />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Supprimer ${realisation.title}`}
                  disabled={deletingId === realisation.id}
                  onClick={() => onDelete(realisation)}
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

  return (
    <AppDataTable
      data={realisations}
      columns={columns}
      isLoading={isLoading}
      isError={isError}
      onRetry={onRetry}
      emptyComponent={<EmptyRealisations />}
    />
  );
}

function EmptyRealisations({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className="flex items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Aucune réalisation pour le moment.</EmptyTitle>
          <EmptyDescription>
            Vous pouvez créer une nouvelle réalisation en cliquant sur le bouton
            ci-dessous.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex gap-2">
            <Button nativeButton={false} onClick={onCreate}>
              Créer une réalisation
            </Button>
            <Button variant="outline">Importer une réalisation</Button>
          </div>
        </EmptyContent>
      </Empty>
    </div>
  );
}
