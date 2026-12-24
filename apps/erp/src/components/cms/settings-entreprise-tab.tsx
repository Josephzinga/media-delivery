"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LogoUpload } from "./logo-upload";
import type { SettingsFormValues } from "./settings-types";

export function SettingsEntrepriseTab({
  isSubmitting,
}: {
  isSubmitting: boolean;
}) {
  const { register, control, formState } =
    useFormContext<SettingsFormValues>();
  const { errors } = formState;
  const values = useWatch({ control });

  return (
    <div className="flex flex-col gap-5 pt-4">
      <Field data-invalid={Boolean(errors.agencyName)}>
        <FieldLabel htmlFor="settings-agency-name">Nom de l’agence *</FieldLabel>
        <Input
          id="settings-agency-name"
          placeholder="SCOM"
          aria-invalid={Boolean(errors.agencyName)}
          {...register("agencyName")}
        />
        <FieldError errors={[errors.agencyName]} />
      </Field>

      <Field data-invalid={Boolean(errors.slogan)}>
        <FieldLabel htmlFor="settings-slogan">Slogan *</FieldLabel>
        <Input
          id="settings-slogan"
          placeholder="Au cœur de votre visibilité"
          aria-invalid={Boolean(errors.slogan)}
          {...register("slogan")}
        />
        <FieldError errors={[errors.slogan]} />
      </Field>

      <Field data-invalid={Boolean(errors.shortPresentation)}>
        <FieldLabel htmlFor="settings-short-presentation">
          Présentation courte
        </FieldLabel>
        <Textarea
          id="settings-short-presentation"
          rows={3}
          placeholder="Une phrase qui présente l’agence en quelques mots."
          aria-invalid={Boolean(errors.shortPresentation)}
          {...register("shortPresentation")}
        />
        <FieldDescription>
          Utilisée dans l’en-tête et les résumés du site public.
        </FieldDescription>
        <FieldError errors={[errors.shortPresentation]} />
      </Field>

      <Controller
        name="logo"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel>Logo</FieldLabel>
            <LogoUpload
              value={field.value ?? null}
              alt={values.agencyName || "Logo SCOM"}
              onChange={field.onChange}
              disabled={isSubmitting}
            />
            <FieldDescription>
              Format carré ou transparent recommandé, 5 Mo maximum.
            </FieldDescription>
          </Field>
        )}
      />
    </div>
  );
}
