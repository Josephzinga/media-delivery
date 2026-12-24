"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCmsSettings } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

export function SettingsManager() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: getCmsSettings,
  });

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Impossible de charger les paramètres</AlertTitle>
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

  if (isPending || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Paramètres du site</CardTitle>
          <CardDescription>Chargement des paramètres en cours…</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-5">
            <Skeleton className="h-9 w-full max-w-80" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <SettingsForm
      key={JSON.stringify(data)}
      settings={data}
      onSaved={() => {
        void queryClient.invalidateQueries({ queryKey: ["cms-settings"] });
      }}
    />
  );
}
