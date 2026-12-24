"use client";

import { useFormContext } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HOME_SECTIONS, type SettingsFormValues } from "./settings-types";

export function SettingsAccueilTab() {
  const { register, formState } = useFormContext<SettingsFormValues>();
  const { errors } = formState;

  return (
    <div className="flex flex-col gap-6 pt-4">
      {HOME_SECTIONS.map(({ key, label }) => (
        <div
          key={key}
          className="flex flex-col gap-4 border-t border-border pt-4 first:border-t-0 first:pt-0"
        >
          <p className="text-sm font-semibold">{label}</p>

          <Field>
            <FieldLabel htmlFor={`home-${key}-eyebrow`}>Sur-titre</FieldLabel>
            <Input
              id={`home-${key}-eyebrow`}
              placeholder="Ex. Ce que nous faisons"
              {...register(`home.${key}.eyebrow`)}
            />
            <FieldError errors={[errors.home?.[key]?.eyebrow]} />
          </Field>

          <Field>
            <FieldLabel htmlFor={`home-${key}-title`}>Titre</FieldLabel>
            <Input
              id={`home-${key}-title`}
              placeholder="Titre de la section"
              {...register(`home.${key}.title`)}
            />
            <FieldError errors={[errors.home?.[key]?.title]} />
          </Field>

          <Field>
            <FieldLabel htmlFor={`home-${key}-description`}>
              Texte descriptif
            </FieldLabel>
            <Textarea
              id={`home-${key}-description`}
              rows={3}
              placeholder="Texte affiché sous le titre de la section."
              {...register(`home.${key}.description`)}
            />
            <FieldDescription>
              Laissez vide pour masquer le texte sur le site public.
            </FieldDescription>
            <FieldError errors={[errors.home?.[key]?.description]} />
          </Field>
        </div>
      ))}
    </div>
  );
}
