"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { isAxiosError } from "axios";
import {
  ServiceEditorSchema,
  textToRichTextDoc,
  type CmsService,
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
import RichTextEditor from "@/components/rich-text-editor";
import { api } from "@/lib/axios";
import { toast } from "@/components/ui/toast";
import { ServiceCoverUpload } from "./service-cover-upload";
import { ServiceOfferingsInput } from "./service-offerings-input";
import { ServiceStatusSelect } from "./service-status";

interface ServiceFormProps {
  service: CmsService | null;
  onCancel: () => void;
  onSaved: () => void;
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "La sauvegarde du service a échoué.";
  }

  const message = "message" in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string") return message;
  return "La sauvegarde du service a échoué.";
}

export function ServiceForm({ service, onCancel, onSaved }: ServiceFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cover, setCover] = useState<PublicMedia | null>(
    service?.cover ?? null,
  );
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ServiceEditorSchema>({
    resolver: zodResolver(ServiceEditorSchema),
    mode: "onBlur",
    defaultValues: {
      title: service?.title ?? "",
      slug: service?.slug,
      tagline: service?.tagline ?? "",
      summary: service?.summary ?? null,
      body: service?.body ?? null,
      offerings: service?.offerings ?? [],
      coverId: service?.coverId ?? null,
      sortOrder: service?.sortOrder ?? 0,
      status: service?.status ?? "DRAFT",
      publishAt: service?.publishAt ?? null,
      unpublishAt: service?.unpublishAt ?? null,
    },
  });

  async function onSubmit(values: ServiceEditorSchema) {
    const endpoint = service ? `/cms/services/${service.id}` : "/cms/services";
    setSubmitError(null);

    const payload = {
      ...values,
      summary:
        typeof values.summary === "string"
          ? textToRichTextDoc(values.summary)
          : (values.summary ?? null),
      body:
        typeof values.body === "string"
          ? textToRichTextDoc(values.body)
          : (values.body ?? null),
    };

    try {
      const request = service
        ? api.put(endpoint, payload)
        : api.post(endpoint, payload);

      await toast.promise(request, {
        loading: service ? "Mise à jour en cours…" : "Création en cours…",
        success: service ? "Service mis à jour" : "Service créé",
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
          {service ? "Modifier le service" : "Nouveau service"}
        </CardTitle>
        <CardDescription>
          Les champs marqués d’un astérisque sont obligatoires. La publication
          devient visible immédiatement sur le site public.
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
            <Field>
              <FieldLabel htmlFor="service-title">Titre *</FieldLabel>
              <Input
                id="service-title"
                placeholder="Communication institutionnelle"
                aria-invalid={!!errors.title}
                {...register("title")}
              />
              <FieldError id="service-title-error" errors={[errors.title]} />
            </Field>

            <Field data-invalid={Boolean(errors.slug)}>
              <FieldLabel htmlFor="service-slug">Slug</FieldLabel>
              <Controller
                name="slug"
                control={control}
                render={({ field, fieldState }) => (
                  <Input
                    id="service-slug"
                    placeholder="communication-institutionnelle"
                    value={field.value ?? ""}
                    onChange={(event) =>
                      field.onChange(event.target.value || undefined)
                    }
                    aria-invalid={fieldState.invalid}
                    aria-describedby={
                      fieldState.invalid
                        ? "service-slug-error service-slug-description"
                        : "service-slug-description"
                    }
                  />
                )}
              />
              <FieldDescription id="service-slug-description">
                Généré automatiquement si laissé vide.
              </FieldDescription>
              <FieldError id="service-slug-error" errors={[errors.slug]} />
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.tagline)}>
            <FieldLabel htmlFor="service-tagline">Accroche</FieldLabel>
            <Input
              id="service-tagline"
              placeholder="Une phrase courte et impactante"
              aria-invalid={Boolean(errors.tagline)}
              aria-describedby={
                errors.tagline ? "service-tagline-error" : undefined
              }
              {...register("tagline")}
            />
            <FieldError id="service-tagline-error" errors={[errors.tagline]} />
          </Field>

          <Controller
            name="summary"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Résumé</FieldLabel>
                <RichTextEditor
                  mode="json"
                  value={field.value ?? null}
                  onChange={(doc) =>
                    field.onChange(doc as ServiceEditorSchema["summary"])
                  }
                />
                <FieldDescription>
                  Affiché en tête du corps de la page du service.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="body"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Présentation</FieldLabel>
                <RichTextEditor
                  mode="json"
                  value={field.value ?? null}
                  onChange={(doc) =>
                    field.onChange(doc as ServiceEditorSchema["body"])
                  }
                />
                <FieldDescription>
                  Contenu principal affiché dans le corps de la page du service.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Field>
            <FieldLabel>Image de couverture</FieldLabel>
            <ServiceCoverUpload
              value={cover}
              onChange={handleCoverChange}
              disabled={isSubmitting}
            />
            <FieldDescription>
              Cette image illustre le service sur le site public.
            </FieldDescription>
          </Field>

          <Controller
            name="offerings"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="service-offerings">Prestations</FieldLabel>
                <ServiceOfferingsInput
                  id="service-offerings"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={fieldState.invalid}
                  describedBy={
                    fieldState.invalid
                      ? "service-offerings-description service-offerings-error"
                      : "service-offerings-description"
                  }
                  disabled={isSubmitting}
                />
                <FieldDescription id="service-offerings-description">
                  Ajoutez les prestations une par une, maximum 30 entrées.
                </FieldDescription>
                <FieldError
                  id="service-offerings-error"
                  errors={[fieldState.error]}
                />
              </Field>
            )}
          />

          <div className="grid gap-5 md:grid-cols-3">
            <Controller
              name="status"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="service-status">Statut *</FieldLabel>
                  <ServiceStatusSelect
                    id="service-status"
                    value={field.value}
                    onValueChange={field.onChange}
                    invalid={fieldState.invalid}
                    describedBy={
                      fieldState.invalid ? "service-status-error" : undefined
                    }
                    disabled={isSubmitting}
                  />
                  <FieldError
                    id="service-status-error"
                    errors={[fieldState.error]}
                  />
                </Field>
              )}
            />

            <Controller
              name="sortOrder"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="service-sort-order">
                    Ordre d’affichage *
                  </FieldLabel>
                  <Input
                    id="service-sort-order"
                    type="number"
                    min={0}
                    max={10_000}
                    value={field.value ?? 0}
                    onChange={(event) =>
                      field.onChange(Number(event.target.value))
                    }
                    aria-invalid={fieldState.invalid}
                    aria-describedby={
                      fieldState.invalid
                        ? "service-sort-order-error"
                        : undefined
                    }
                  />
                  <FieldError
                    id="service-sort-order-error"
                    errors={[fieldState.error]}
                  />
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
