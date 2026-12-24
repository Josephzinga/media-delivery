"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CircleAlertIcon } from "lucide-react";
import { useState } from "react";
import type { CmsPage } from "@scom/shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/axios";
import { getCmsPages } from "@/lib/pages";
import HeaderSection from "@/components/cms/header-section";
import PageDataTable from "./data-table";
import { PageForm } from "@/components/pages/page-form";

const EMPTY_PAGES: CmsPage[] = [];

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const payload = error.response?.data;
    if (
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload
    ) {
      const message = payload.message;
      if (Array.isArray(message)) return message.join(" ");
      if (typeof message === "string") return message;
    }
    if (error.code === "ERR_NETWORK") {
      return "Impossible de joindre le serveur.";
    }
  }
  return "La suppression de la page a échoué.";
}

export function PageManager() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["pages"],
    queryFn: getCmsPages,
  });
  const pages = data ?? EMPTY_PAGES;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [pageToDelete, setPageToDelete] = useState<CmsPage | null>(null);

  const editingPage = pages.find((page) => page.id === editingId) ?? null;

  function closeForm() {
    setEditingId(null);
    setIsCreating(false);
  }

  function openCreateForm() {
    setEditingId(null);
    setIsCreating(true);
  }

  function handleSaved() {
    closeForm();
    void queryClient.invalidateQueries({ queryKey: ["pages"] });
  }

  async function deletePage(page: CmsPage) {
    setDeleteError(null);
    setIsDeleting(page.id);
    try {
      await api.delete(`/cms/pages/${page.id}`);
      if (editingId === page.id) closeForm();
      await queryClient.invalidateQueries({ queryKey: ["pages"] });
      setPageToDelete(null);
    } catch (error) {
      setDeleteError(getErrorMessage(error));
      setPageToDelete(null);
    } finally {
      setIsDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <HeaderSection
        title="Pages"
        description="Gérez les pages publiées sur le site public."
        buttonText="Nouvelle page"
        onButtonClick={openCreateForm}
      />

      {deleteError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Suppression impossible</AlertTitle>
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      ) : null}

      {isCreating || editingPage ? (
        <PageForm
          key={editingPage?.id ?? "new"}
          page={editingPage}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Pages enregistrées</CardTitle>
          <CardDescription>
            {pages.length} page{pages.length > 1 ? "s" : ""} au total.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PageDataTable
            pages={pages}
            isLoading={isPending}
            isError={isError}
            onRetry={() => void refetch()}
            onCreate={openCreateForm}
            onEdit={(page) => {
              setIsCreating(false);
              setEditingId(page.id);
            }}
            onDelete={setPageToDelete}
            deletingId={isDeleting}
          />
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(pageToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPageToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette page ?</AlertDialogTitle>
            <AlertDialogDescription>
              « {pageToDelete?.title} » sera définitivement retirée du site
              public. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(isDeleting)}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={Boolean(isDeleting)}
              onClick={(event) => {
                event.preventDefault();
                if (pageToDelete) void deletePage(pageToDelete);
              }}
            >
              {isDeleting ? "Suppression…" : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
