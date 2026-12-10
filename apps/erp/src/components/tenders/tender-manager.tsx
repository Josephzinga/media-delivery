"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Plus } from "lucide-react";
import { useState } from "react";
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
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/axios";
import { getCmsTenders, type CmsTender } from "@/lib/tenders";
import { TenderForm } from "./tender-form";
import { TenderTable } from "./tender-table";
import HeaderSection from "@/components/cms/header-section";

const EMPTY_TENDERS: CmsTender[] = [];

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const payload = error.response?.data;
    if (typeof payload === "object" && payload !== null && "message" in payload) {
      const message = payload.message;
      if (Array.isArray(message)) return message.join(" ");
      if (typeof message === "string") return message;
    }
    if (error.code === "ERR_NETWORK") {
      return "Impossible de joindre le serveur.";
    }
  }
  return "La suppression de l’appel d’offres a échoué.";
}

export function TenderManager() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["tenders"],
    queryFn: getCmsTenders,
  });
  const tenders = data ?? EMPTY_TENDERS;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [tenderToDelete, setTenderToDelete] = useState<CmsTender | null>(null);

  const editingTender =
    tenders.find((tender) => tender.id === editingId) ?? null;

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
    void queryClient.invalidateQueries({ queryKey: ["tenders"] });
  }

  async function deleteTender(tender: CmsTender) {
    setDeleteError(null);
    setIsDeleting(tender.id);

    try {
      await api.delete(`/cms/tenders/${tender.id}`);
      if (editingId === tender.id) closeForm();
      await queryClient.invalidateQueries({ queryKey: ["tenders"] });
      setTenderToDelete(null);
    } catch (error) {
      setDeleteError(getErrorMessage(error));
      setTenderToDelete(null);
    } finally {
      setIsDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">

        <HeaderSection
          title=" Appels d’offres"
          description="  Gérez les appels d’offres et les appels à candidatures publiés sur le site public."
          buttonText="Nouvel appel d’offres"
        />


      {deleteError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Suppression impossible</AlertTitle>
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      ) : null}

      {isCreating || editingTender ? (
        <TenderForm
          key={editingTender?.id ?? "new"}
          tender={editingTender}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Appels d’offres enregistrés</CardTitle>
          <CardDescription>
            {tenders.length} appel{tenders.length > 1 ? "s" : ""} d’offres au total.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TenderTable
            tenders={tenders}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
            onCreate={openCreateForm}
            onEdit={(tender) => {
              setIsCreating(false);
              setEditingId(tender.id);
            }}
            onDelete={setTenderToDelete}
            deletingId={isDeleting}
          />
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(tenderToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setTenderToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet appel d’offres ?</AlertDialogTitle>
            <AlertDialogDescription>
              « {tenderToDelete?.title} » sera définitivement supprimé du site
              public, ainsi que ses pièces jointes. Cette action est irréversible.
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
                if (tenderToDelete) void deleteTender(tenderToDelete);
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
