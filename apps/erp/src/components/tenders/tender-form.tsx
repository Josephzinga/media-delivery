"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { api } from "@/lib/axios";
import {
  fromDateTimeLocalValue,
  richTextToText,
  tenderFormSchema,
  toDateTimeLocalValue,
  toTenderPayload,
  TENDER_TYPE_LABELS,
  TENDER_TYPES,
  type CmsTender,
  type TenderFormValues,
  type TenderType,
} from "@/lib/tenders";
import { TenderAttachmentsInput, type TenderAttachmentValue } from "./tender-attachments-input";
import { TenderStatusSelect } from "./tender-status";

interface TenderFormProps {
  tender: CmsTender | null;
  onCancel: () => void;
  onSaved: () => void;
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "La sauvegarde de l’appel d’offres a échoué.";
  }
  const message = "message" in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string") return message;
  return "La sauvegarde de l’appel d’offres a échoué.";
}

function initialAttachments(tender: CmsTender | null): TenderAttachmentValue[] {
  return (tender?.attachments ?? []).map((attachment) => ({
    mediaId: attachment.mediaId ?? attachment.media?.id ?? "",
    label: attachment.label ?? "",
    media: attachment.media,
  }));
}

export function TenderForm({ tender, onCancel, onSaved }: TenderFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TenderFormValues>({
    resolver: zodResolver(tenderFormSchema),
    mode: "onBlur",
    defaultValues: {
      title: tender?.title ?? "",
      slug: tender?.slug ?? "",
      type: tender?.type ?? "TENDER",
      issuer: tender?.issuer ?? "",
      reference: tender?.reference ?? "",
      descriptionText: richTextToText(tender?.description),
      conditionsText: richTextToText(tender?.conditions),
      deadline: tender?.deadline ?? null,
      status: tender?.status ?? "DRAFT",
      publishAt: tender?.publishAt ?? null,
      unpublishAt: tender?.unpublishAt ?? null,
      externalUrl: tender?.externalUrl ?? "",
      contactName: tender?.contactName ?? "",
      contactEmail: tender?.contactEmail ?? "",
      contactPhone: tender?.contactPhone ?? "",
      viewCount: tender?.viewCount ?? 0,
      clickCount: tender?.clickCount ?? 0,
      attachments: initialAttachments(tender),
    },
  });

  async function onSubmit(values: TenderFormValues) {
    const endpoint = tender ? `/cms/tenders/${tender.id}` : "/cms/tenders";
    setSubmitError(null);

    try {
      const request = tender
        ? api.put(endpoint, toTenderPayload(values))
        : api.post(endpoint, toTenderPayload(values));

      await toast.promise(request, {
        loading: tender ? "Mise à jour en cours…" : "Création en cours…",
        success: tender ? "Appel d’offres mis à jour" : "Appel d’offres créé",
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {tender ? "Modifier l’appel d’offres" : "Nouvel appel d’offres"}
        </CardTitle>
        <CardDescription>
          Renseignez tous les champs utiles, puis enregistrez. La publication est
          visible sur le site public selon le statut et les dates choisies.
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
              <FieldLabel htmlFor="tender-title">Titre *</FieldLabel>
              <Input
                id="tender-title"
                placeholder="Fourniture de matériel informatique"
                aria-invalid={Boolean(errors.title)}
                {...register("title")}
              />
              <FieldError id="tender-title-error" errors={[errors.title]} />
            </Field>

            <Field data-invalid={Boolean(errors.slug)}>
              <FieldLabel htmlFor="tender-slug">Slug</FieldLabel>
              <Input
                id="tender-slug"
                placeholder="fourniture-materiel-informatique"
                aria-invalid={Boolean(errors.slug)}
                {...register("slug")}
              />
              <FieldDescription>Généré automatiquement si laissé vide.</FieldDescription>
              <FieldError id="tender-slug-error" errors={[errors.slug]} />
            </Field>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Controller
              name="type"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-type">Type *</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => field.onChange(value as TenderType)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="tender-type"
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Choisir un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {TENDER_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {TENDER_TYPE_LABELS[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Field data-invalid={Boolean(errors.issuer)}>
              <FieldLabel htmlFor="tender-issuer">Organisme émetteur *</FieldLabel>
              <Input
                id="tender-issuer"
                placeholder="Ministère de la Communication"
                aria-invalid={Boolean(errors.issuer)}
                {...register("issuer")}
              />
              <FieldError errors={[errors.issuer]} />
            </Field>

            <Field data-invalid={Boolean(errors.reference)}>
              <FieldLabel htmlFor="tender-reference">Référence</FieldLabel>
              <Input
                id="tender-reference"
                placeholder="AO-2026-014"
                aria-invalid={Boolean(errors.reference)}
                {...register("reference")}
              />
              <FieldError errors={[errors.reference]} />
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.descriptionText)}>
            <FieldLabel htmlFor="tender-description">Description</FieldLabel>
            <Textarea
              id="tender-description"
              rows={5}
              placeholder="Objet de l’appel d’offres, prestations attendues…"
              aria-invalid={Boolean(errors.descriptionText)}
              {...register("descriptionText")}
            />
            <FieldDescription>
              Un paragraphe par ligne. Le contenu est enregistré au format texte structuré.
            </FieldDescription>
            <FieldError errors={[errors.descriptionText]} />
          </Field>

          <Field data-invalid={Boolean(errors.conditionsText)}>
            <FieldLabel htmlFor="tender-conditions">Conditions de participation</FieldLabel>
            <Textarea
              id="tender-conditions"
              rows={5}
              placeholder="Critères d’éligibilité, pièces à fournir, délais…"
              aria-invalid={Boolean(errors.conditionsText)}
              {...register("conditionsText")}
            />
            <FieldError errors={[errors.conditionsText]} />
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Controller
              name="deadline"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-deadline">Date limite de dépôt</FieldLabel>
                  <Input
                    id="tender-deadline"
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

            <Controller
              name="status"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-status">Statut *</FieldLabel>
                  <TenderStatusSelect
                    id="tender-status"
                    value={field.value}
                    onValueChange={field.onChange}
                    invalid={fieldState.invalid}
                    disabled={isSubmitting}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Controller
              name="publishAt"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-publish-at">Publication prévue</FieldLabel>
                  <Input
                    id="tender-publish-at"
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

            <Controller
              name="unpublishAt"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-unpublish-at">Fin de publication</FieldLabel>
                  <Input
                    id="tender-unpublish-at"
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

          <div className="grid gap-5 md:grid-cols-2">
            <Field data-invalid={Boolean(errors.externalUrl)}>
              <FieldLabel htmlFor="tender-external-url">URL de dépôt en ligne</FieldLabel>
              <Input
                id="tender-external-url"
                type="url"
                placeholder="https://..."
                aria-invalid={Boolean(errors.externalUrl)}
                {...register("externalUrl")}
              />
              <FieldError errors={[errors.externalUrl]} />
            </Field>

            <Field data-invalid={Boolean(errors.contactEmail)}>
              <FieldLabel htmlFor="tender-contact-email">E-mail de contact</FieldLabel>
              <Input
                id="tender-contact-email"
                type="email"
                placeholder="appels-offres@example.org"
                aria-invalid={Boolean(errors.contactEmail)}
                {...register("contactEmail")}
              />
              <FieldError errors={[errors.contactEmail]} />
            </Field>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field data-invalid={Boolean(errors.contactName)}>
              <FieldLabel htmlFor="tender-contact-name">Nom du contact</FieldLabel>
              <Input
                id="tender-contact-name"
                placeholder="Service achats"
                aria-invalid={Boolean(errors.contactName)}
                {...register("contactName")}
              />
              <FieldError errors={[errors.contactName]} />
            </Field>

            <Field data-invalid={Boolean(errors.contactPhone)}>
              <FieldLabel htmlFor="tender-contact-phone">Téléphone de contact</FieldLabel>
              <Input
                id="tender-contact-phone"
                type="tel"
                placeholder="+223 78 00 00 00"
                aria-invalid={Boolean(errors.contactPhone)}
                {...register("contactPhone")}
              />
              <FieldError errors={[errors.contactPhone]} />
            </Field>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Controller
              name="viewCount"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-view-count">Nombre de vues</FieldLabel>
                  <Input
                    id="tender-view-count"
                    type="number"
                    min={0}
                    value={field.value}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              name="clickCount"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tender-click-count">Nombre de clics</FieldLabel>
                  <Input
                    id="tender-click-count"
                    type="number"
                    min={0}
                    value={field.value}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </div>

          <Controller
            name="attachments"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Pièces jointes</FieldLabel>
                <TenderAttachmentsInput
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                />
                <FieldDescription>
                  Ajoutez les fichiers à télécharger, puis précisez le libellé affiché.
                  Maximum 20 pièces jointes.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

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
