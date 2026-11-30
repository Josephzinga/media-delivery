"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { isAxiosError } from "axios";
import {
  RealisationEditorSchema,
  type CmsRealisation,
  type PublicMedia,
} from "@scom/shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/axios";
import { toast } from "@/components/ui/toast";
import { ServiceCoverUpload } from "@/components/services/service-cover-upload";
import { ServiceStatusSelect } from "@/components/services/service-status";

interface RealisationFormProps {
  realisation: CmsRealisation | null;
  onCancel: () => void;
  onSaved: () => void;
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "La sauvegarde de la réalisation a échoué.";
  }

  const message = "message" in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string") return message;
  return "La sauvegarde de la réalisation a échoué.";
}

function toDateTimeLocalValue(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromDateTimeLocalValue(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function RealisationForm({
  realisation,
  onCancel,
  onSaved,
}: RealisationFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cover, setCover] = useState<PublicMedia | null>(
    realisation?.cover ?? null,
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(RealisationEditorSchema),
    mode: "onBlur",
    defaultValues: {
      title: realisation?.title ?? "",
      slug: realisation?.slug,
      clientName: realisation?.clientName ?? "",
      serviceId: realisation?.serviceId ?? null,
      completedOn: realisation?.completedOn ?? null,
      summary: realisation?.summary ?? "",
      coverId: realisation?.coverId ?? null,
      videoUrl: realisation?.videoUrl ?? "",
      featured: realisation?.featured ?? false,
      sortOrder: realisation?.sortOrder ?? 0,
      status: realisation?.status ?? ("DRAFT" as const),
      publishAt: realisation?.publishAt ?? null,
      unpublishAt: realisation?.unpublishAt ?? null,
    },
  });

  async function onSubmit(values: any) {
    const endpoint = realisation
      ? `/cms/realisations/${realisation.id}`
      : "/cms/realisations";
    setSubmitError(null);

    const payload = {
      ...values,
      videoUrl: values.videoUrl?.trim() ? values.videoUrl.trim() : null,
      clientName: values.clientName?.trim()
        ? values.clientName.trim()
        : undefined,
      summary: values.summary?.trim() ? values.summary.trim() : undefined,
    };

    try {
      const request = realisation
        ? api.put(endpoint, payload)
        : api.post(endpoint, payload);

      await toast.promise(request, {
        loading: realisation ? "Mise à jour en cours…" : "Création en cours…",
        success: realisation ? "Réalisation mise à jour" : "Réalisation créée",
        error: (error) =>
          getErrorMessage(isAxiosError(error) ? error.response?.data : error),
      });

      onSaved();
      router.refresh();
    } catch (error) {
      setSubmitError(
        getErrorMessage(isAxiosError(error) ? error.response?.data : error),
      );
    }
  }

  function handleCoverChange(media: PublicMedia | null) {
    setCover(media);
    setValue("coverId", media?.id ?? null, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {realisation ? "Modifier la réalisation" : "Nouvelle réalisation"}
        </CardTitle>
        <CardDescription>
          Renseignez les informations de la réalisation. La publication devient
          visible sur le site public.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-5"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {submitError ? (
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>Enregistrement impossible</AlertTitle>
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-5 md:grid-cols-2">
            <Field data-invalid={Boolean(errors.title)}>
              <FieldLabel htmlFor="realisation-title">Titre *</FieldLabel>
              <Input
                id="realisation-title"
                placeholder="Nom de la réalisation"
                aria-invalid={Boolean(errors.title)}
                {...register("title")}
              />
              <FieldError
                id="realisation-title-error"
                errors={[errors.title]}
              />
            </Field>

            <Field data-invalid={Boolean(errors.slug)}>
              <FieldLabel htmlFor="realisation-slug">Slug</FieldLabel>
              <Controller
                name="slug"
                control={control}
                render={({ field, fieldState }) => (
                  <Input
                    id="realisation-slug"
                    placeholder="nom-de-la-realisation"
                    value={field.value ?? ""}
                    onChange={(event) =>
                      field.onChange(event.target.value || undefined)
                    }
                    aria-invalid={fieldState.invalid}
                  />
                )}
              />
              <FieldDescription>
                Généré automatiquement si laissé vide.
              </FieldDescription>
              <FieldError id="realisation-slug-error" errors={[errors.slug]} />
            </Field>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field data-invalid={Boolean(errors.clientName)}>
              <FieldLabel htmlFor="realisation-client">Client</FieldLabel>
              <Input
                id="realisation-client"
                placeholder="Nom du client"
                aria-invalid={Boolean(errors.clientName)}
                {...register("clientName")}
              />
              <FieldError errors={[errors.clientName]} />
            </Field>

            <Field data-invalid={Boolean(errors.videoUrl)}>
              <FieldLabel htmlFor="realisation-video">URL vidéo</FieldLabel>
              <Input
                id="realisation-video"
                placeholder="https://..."
                aria-invalid={Boolean(errors.videoUrl)}
                {...register("videoUrl")}
              />
              <FieldError errors={[errors.videoUrl]} />
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.summary)}>
            <FieldLabel htmlFor="realisation-summary">Résumé</FieldLabel>
            <Textarea
              id="realisation-summary"
              rows={4}
              placeholder="Décrivez la réalisation en quelques lignes."
              aria-invalid={Boolean(errors.summary)}
              {...register("summary")}
            />
            <FieldError errors={[errors.summary]} />
          </Field>

          <Field>
            <FieldLabel>Image de couverture</FieldLabel>
            <ServiceCoverUpload
              value={cover}
              onChange={handleCoverChange}
              disabled={isSubmitting}
            />
          </Field>

          <div className="grid gap-5 md:grid-cols-3">
            <Controller
              name="status"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="realisation-status">Statut *</FieldLabel>
                  <ServiceStatusSelect
                    id="realisation-status"
                    value={field.value}
                    onValueChange={field.onChange}
                    invalid={fieldState.invalid}
                    disabled={isSubmitting}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              name="sortOrder"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="realisation-sort-order">
                    Ordre d’affichage *
                  </FieldLabel>
                  <Input
                    id="realisation-sort-order"
                    type="number"
                    min={0}
                    max={10_000}
                    value={field.value ?? 0}
                    onChange={(event) =>
                      field.onChange(Number(event.target.value))
                    }
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              name="featured"
              control={control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="realisation-featured">
                    Mise en avant
                  </FieldLabel>
                  <div className="flex h-9 items-center gap-2">
                    <input
                      id="realisation-featured"
                      type="checkbox"
                      checked={Boolean(field.value)}
                      onChange={(event) => field.onChange(event.target.checked)}
                      disabled={isSubmitting}
                    />
                    <span className="text-sm text-muted-foreground">
                      Afficher en priorité
                    </span>
                  </div>
                </Field>
              )}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Controller
              name="completedOn"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="realisation-completed-on">
                    Date de réalisation
                  </FieldLabel>
                  <Input
                    id="realisation-completed-on"
                    type="datetime-local"
                    value={toDateTimeLocalValue(field.value)}
                    onChange={(event) =>
                      field.onChange(fromDateTimeLocalValue(event.target.value))
                    }
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Save />
              {isSubmitting ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
