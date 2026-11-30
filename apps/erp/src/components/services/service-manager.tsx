"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { CmsService } from "@scom/shared";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Plus } from "lucide-react";
import { useState } from "react";
import { ServiceForm } from "@/components/services/service-form";
import { ServicesTable } from "@/components/services/services-table";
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
import { getCmsServices } from "@/lib/services";

const EMPTY_SERVICES: CmsService[] = [];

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

  return "La suppression du service a échoué.";
}

export function ServiceManager() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: getCmsServices,
  });
  const services = data ?? EMPTY_SERVICES;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<CmsService | null>(
    null,
  );

  const editingService =
    services.find((service) => service.id === editingId) ?? null;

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
    void queryClient.invalidateQueries({ queryKey: ["services"] });
  }

  async function deleteService(service: CmsService) {
    setDeleteError(null);
    setIsDeleting(service.id);

    try {
      await api.delete(`/cms/services/${service.id}`);

      if (editingId === service.id) closeForm();
      await queryClient.invalidateQueries({ queryKey: ["services"] });
      setServiceToDelete(null);
    } catch (error) {
      setDeleteError(getErrorMessage(error));
      setServiceToDelete(null);
    } finally {
      setIsDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green">
            CMS
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Services</h1>
          <p className="mt-2">
            Gérez les domaines d’expertise publiés sur le site public.
          </p>
        </div>
        <Button type="button" onClick={openCreateForm}>
          <Plus />
          Nouveau service
        </Button>
      </div>

      {deleteError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Suppression impossible</AlertTitle>
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      ) : null}

      {isCreating || editingService ? (
        <ServiceForm
          key={editingService?.id ?? "new"}
          service={editingService}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Services enregistrés</CardTitle>
          <CardDescription>
            {services.length} service{services.length > 1 ? "s" : ""} au total.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ServicesTable
            services={services}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
            onCreate={openCreateForm}
            onEdit={(service) => {
              setIsCreating(false);
              setEditingId(service.id);
            }}
            onDelete={setServiceToDelete}
            deletingId={isDeleting}
          />
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(serviceToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setServiceToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce service ?</AlertDialogTitle>
            <AlertDialogDescription>
              « {serviceToDelete?.title} » sera définitivement supprimé du site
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
                if (serviceToDelete) void deleteService(serviceToDelete);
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
