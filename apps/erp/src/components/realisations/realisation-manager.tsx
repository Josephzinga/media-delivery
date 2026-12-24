"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { CmsRealisation } from "@scom/shared";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Plus } from "lucide-react";
import { useState } from "react";
import { RealisationForm } from "@/components/realisations/realisation-form";
import { RealisationsTable } from "@/components/realisations/realisations-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { AppAlertDialog } from "@/components/app-alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/axios";
import { getCmsRealisations } from "@/lib/realisations";
import HeaderSection from "../cms/header-section";

const EMPTY_REALISATIONS: CmsRealisation[] = [];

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

  return "La suppression de la réalisation a échoué.";
}

export function RealisationManager() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["realisations"],
    queryFn: getCmsRealisations,
  });
  const realisations = data ?? EMPTY_REALISATIONS;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [realisationToDelete, setRealisationToDelete] =
    useState<CmsRealisation | null>(null);

  const editingRealisation =
    realisations.find((realisation) => realisation.id === editingId) ?? null;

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
    void queryClient.invalidateQueries({ queryKey: ["realisations"] });
  }

  async function deleteRealisation(realisation: CmsRealisation) {
    setDeleteError(null);
    setIsDeleting(realisation.id);

    try {
      await api.delete(`/cms/realisations/${realisation.id}`);
      if (editingId === realisation.id) closeForm();
      await queryClient.invalidateQueries({ queryKey: ["realisations"] });
      setRealisationToDelete(null);
    } catch (error) {
      setDeleteError(getErrorMessage(error));
      setRealisationToDelete(null);
    } finally {
      setIsDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <HeaderSection
        title="Réalisations"
        onButtonClick={() => openCreateForm()}
        description="Gérez les réalisations publiées sur le site public."
        buttonText=" Nouvelle réalisation"
      />
      {deleteError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Suppression impossible</AlertTitle>
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      ) : null}

      {(isCreating || editingRealisation) && (
        <RealisationForm
          key={editingRealisation?.id ?? "new"}
          realisation={editingRealisation}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Réalisations enregistrées</CardTitle>
          <CardDescription>
            {realisations.length} réalisation
            {realisations.length > 1 ? "s" : ""} au total.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RealisationsTable
            realisations={realisations}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
            onCreate={openCreateForm}
            onEdit={(realisation) => {
              setIsCreating(false);
              setEditingId(realisation.id);
            }}
            onDelete={setRealisationToDelete}
            deletingId={isDeleting}
          />
        </CardContent>
      </Card>

      <AppAlertDialog
        open={Boolean(realisationToDelete)}
        onOpenChange={(open) => {
          if (!open) setRealisationToDelete(null);
        }}
        title="Supprimer cette réalisation ?"
        description={
          <>
            « {realisationToDelete?.title} » sera définitivement supprimée du
            site public. Cette action est irréversible.
          </>
        }
        confirmLabel="Supprimer"
        pendingLabel="Suppression…"
        isPending={Boolean(isDeleting)}
        onConfirm={() => {
          if (realisationToDelete) void deleteRealisation(realisationToDelete);
        }}
      />
    </div>
  );
}
