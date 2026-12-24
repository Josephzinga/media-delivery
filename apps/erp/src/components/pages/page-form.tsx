"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Save } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { pageFormSchema, type CmsPage, type PublishStatus } from "@scom/shared";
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
import { toast } from "@/components/ui/toast";
import { ServiceStatusSelect } from "@/components/services/service-status";
import { api } from "@/lib/axios";

interface PageFormProps {
  page: CmsPage | null;
  onCancel: () => void;
  onSaved: () => void;
}

type PageFormValues = z.input<typeof pageFormSchema>;

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "La sauvegarde de la page a échoué.";
  }
  const message = "message" in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string") return message;
  return "La sauvegarde de la page a échoué.";
}

export function PageForm({ page, onCancel, onSaved }: PageFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PageFormValues>({
    resolver: zodResolver(pageFormSchema),
    mode: "onBlur",
    defaultValues: {
      title: page?.title ?? "",
      slug: page?.slug ?? "",
      status: page?.status ?? "DRAFT",
      body: {
        eyebrow: page?.body?.eyebrow ?? "",
        title: page?.body?.title ?? page?.title ?? "",
        description: page?.body?.description ?? "",
        note: page?.body?.note ?? "",
        items: page?.body?.items ?? [],
      },
    },
  });

  async function onSubmit(values: PageFormValues) {
    setSubmitError(null);
    const clean = (value?: string | null) => value?.trim() || null;

    const payload = {
      title: values.title,
      slug: clean(values.slug),
      status: values.status,
      body: {
        eyebrow: clean(values.body?.eyebrow),
        title: values.body?.title ?? values.title,
        description: clean(values.body?.description),
        note: clean(values.body?.note),
        // Les éléments sont gérés depuis la page dédiée /cms/pages/[slug].
        items: values.body?.items ?? [],
      },
    };

    try {
      await toast.promise(
        page
          ? api.put(`/cms/pages/${page.id}`, payload)
          : api.post("/cms/pages", payload),
        {
          loading: page ? "Mise à jour en cours…" : "Création en cours…",
          success: page ? "Page mise à jour" : "Page créée",
          error: (error) =>
            getErrorMessage(isAxiosError(error) ? error.response?.data : error),
        },
      );
      onSaved();
    } catch (error) {
      setSubmitError(
        getErrorMessage(isAxiosError(error) ? error.response?.data : error),
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{page ? "Modifier la page" : "Nouvelle page"}</CardTitle>
        <CardDescription>
          Le contenu est affiché sur le site public une fois la page publiée.
          Les éléments se gèrent depuis la page dédiée.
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

          <div className="grid gap-5 md:grid-cols-3">
            <Field data-invalid={Boolean(errors.title)}>
              <FieldLabel htmlFor="page-title">Titre *</FieldLabel>
              <Input
                id="page-title"
                placeholder="Nos émissions"
                aria-invalid={Boolean(errors.title)}
                {...register("title")}
              />
              <FieldError errors={[errors.title]} />
            </Field>

            <Field data-invalid={Boolean(errors.slug)}>
              <FieldLabel htmlFor="page-slug">Slug</FieldLabel>
              <Input
                id="page-slug"
                placeholder="emissions"
                aria-invalid={Boolean(errors.slug)}
                {...register("slug")}
              />
              <FieldDescription>Généré si laissé vide.</FieldDescription>
              <FieldError errors={[errors.slug]} />
            </Field>

            <Controller
              name="status"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Statut *</FieldLabel>
                  <ServiceStatusSelect
                    value={field.value as PublishStatus}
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
            <Field>
              <FieldLabel htmlFor="page-body-eyebrow">Sur-titre</FieldLabel>
              <Input
                id="page-body-eyebrow"
                placeholder="Nos productions audiovisuelles"
                {...register("body.eyebrow")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="page-body-title">Titre affiché *</FieldLabel>
              <Input
                id="page-body-title"
                placeholder="Nos émissions"
                {...register("body.title")}
              />
              <FieldError errors={[errors.body?.title]} />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="page-body-description">Description</FieldLabel>
            <Textarea
              id="page-body-description"
              rows={3}
              placeholder="Texte descriptif de la section."
              {...register("body.description")}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="page-body-note">Note</FieldLabel>
            <Textarea
              id="page-body-note"
              rows={2}
              placeholder="Note affichée en fin de section."
              {...register("body.note")}
            />
          </Field>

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
