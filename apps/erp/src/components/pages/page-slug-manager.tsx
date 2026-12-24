"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  type ColumnDef,
  tableFeatures,
} from "@tanstack/react-table";
import { isAxiosError } from "axios";
import { ArrowLeft, CircleAlertIcon, Edit3, Plus, Save, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { PageItem } from "@scom/shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { AppDataTable } from "@/components/app-data-table";
import HeaderSection from "@/components/cms/header-section";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { api } from "@/lib/axios";
import { getCmsPageBySlug, richTextToPlainText } from "@/lib/pages";
import { PageItemDialog } from "./page-item-dialog";

type ItemFeatures = ReturnType<typeof tableFeatures>;
const columnHelper = createColumnHelper<ItemFeatures, PageItem>();

function createItemColumns({
  onEdit,
  onDelete,
}: {
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}): ColumnDef<ItemFeatures, PageItem>[] {
  return columnHelper.columns([
    columnHelper.accessor("title", {
      header: "Élément",
      cell: ({ row }) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">{row.original.title}</span>
          {row.original.tag ? (
            <span className="text-muted-foreground text-xs">
              {row.original.tag}
            </span>
          ) : null}
        </div>
      ),
    }),
    columnHelper.display({
      id: "description",
      header: "Description",
      cell: ({ row }) => (
        <p className="text-muted-foreground line-clamp-2 max-w-xs text-xs">
          {richTextToPlainText(row.original.description) || "—"}
        </p>
      ),
    }),
    columnHelper.display({
      id: "image",
      header: "Image",
      cell: ({ row }) =>
        row.original.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={row.original.image.url}
            alt={row.original.image.alt ?? row.original.title}
            className="size-10 object-cover"
          />
        ) : (
          <span className="text-muted-foreground text-xs">—</span>
        ),
    }),
    columnHelper.display({
      id: "document",
      header: "Document",
      cell: ({ row }) =>
        row.original.document ? (
          <a
            href={row.original.document.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary text-xs underline"
          >
            PDF
          </a>
        ) : (
          <span className="text-muted-foreground text-xs">—</span>
        ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Modifier ${row.original.title}`}
            onClick={() => onEdit(row.index)}
          >
            <Edit3 />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Supprimer ${row.original.title}`}
            onClick={() => onDelete(row.index)}
          >
            <Trash2Icon />
          </Button>
        </div>
      ),
    }),
  ]);
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const payload = error.response?.data;
    if (typeof payload === "object" && payload !== null && "message" in payload) {
      const message = payload.message;
      if (Array.isArray(message)) return message.join(" ");
      if (typeof message === "string") return message;
    }
    if (error.code === "ERR_NETWORK") return "Impossible de joindre le serveur.";
  }
  return "L’enregistrement de la page a échoué.";
}

export function PageSlugManager({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const { data: page, isPending, isError, refetch } = useQuery({
    queryKey: ["cms-page", slug],
    queryFn: () => getCmsPageBySlug(slug),
  });

  const [draftItems, setDraftItems] = useState<PageItem[] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const items = draftItems ?? page?.body.items ?? [];
  const columns = createItemColumns({
    onEdit: (index) => {
      setEditingIndex(index);
      setDialogOpen(true);
    },
    onDelete: (index) => setDraftItems(items.filter((_, i) => i !== index)),
  });

  function handleSaveItem(item: PageItem) {
    const next = [...items];
    if (editingIndex === null) next.push(item);
    else next[editingIndex] = item;
    setDraftItems(next);
  }

  async function savePage() {
    if (!page) return;
    setIsSaving(true);
    setSaveError(null);
    const payload = {
      title: page.title,
      slug: page.slug,
      status: page.status,
      body: { ...page.body, items },
    };

    try {
      await toast.promise(
        page.id
          ? api.put(`/cms/pages/${page.id}`, payload)
          : api.post("/cms/pages", payload),
        {
          loading: "Enregistrement en cours…",
          success: "Page enregistrée",
          error: (error) =>
            getErrorMessage(isAxiosError(error) ? error.response?.data : error),
        },
      );
      setDraftItems(null);
      await queryClient.invalidateQueries({ queryKey: ["cms-page", slug] });
      await queryClient.invalidateQueries({ queryKey: ["pages"] });
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Chargement de la page…</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (isError || !page) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Impossible de charger la page</AlertTitle>
        <AlertDescription>
          <p>Vérifiez la connexion à l’API puis réessayez.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            Réessayer
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/cms/pages">
          <ArrowLeft />
          Retour aux pages
        </Link>
      </Button>

      <HeaderSection
        title={page.title}
        description={`${slug} · ${items.length} élément${items.length > 1 ? "s" : ""}`}
        buttonText="Ajouter un élément"
        onButtonClick={() => {
          setEditingIndex(null);
          setDialogOpen(true);
        }}
      />

      {saveError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Enregistrement impossible</AlertTitle>
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Éléments de la page</CardTitle>
          <CardDescription>
            Chaque élément peut contenir une description riche, une image et un
            document PDF stockés sous {slug}/mediaId.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <AppDataTable
            data={items}
            columns={columns}
            isLoading={false}
            isError={false}
            onRetry={() => void refetch()}
            emptyComponent={
              <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
                <p className="font-medium">Aucun élément pour cette page.</p>
                <Button
                  type="button"
                  onClick={() => {
                    setEditingIndex(null);
                    setDialogOpen(true);
                  }}
                >
                  <Plus />
                  Ajouter un élément
                </Button>
              </div>
            }
          />

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="button"
              disabled={isSaving || !draftItems}
              onClick={() => void savePage()}
            >
              <Save />
              {isSaving ? "Enregistrement…" : "Enregistrer les modifications"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <PageItemDialog
        slug={slug}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        value={editingIndex === null ? null : (items[editingIndex] ?? null)}
        onSave={handleSaveItem}
      />
    </div>
  );
}
