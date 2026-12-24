"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Plus, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { SettingsFormValues } from "./settings-types";

export function SettingsContactTab() {
  const { register, control, formState } =
    useFormContext<SettingsFormValues>();
  const { errors } = formState;

  return (
    <div className="flex flex-col gap-5 pt-4">
      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel htmlFor="settings-email">E-mail *</FieldLabel>
        <Input
          id="settings-email"
          type="email"
          placeholder="contact@agence.org"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        <FieldError errors={[errors.email]} />
      </Field>

      <Controller
        name="phones"
        control={control}
        render={({ field, fieldState }) => {
          const phones = field.value ?? [];
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Téléphones</FieldLabel>
              <div className="flex flex-col gap-2">
                {phones.map((phone, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Input
                      aria-label={`Téléphone ${index + 1}`}
                      placeholder="+223 78 00 00 00"
                      value={phone}
                      onChange={(event) => {
                        const next = [...phones];
                        next[index] = event.target.value;
                        field.onChange(next);
                      }}
                      onBlur={field.onBlur}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Retirer le téléphone ${index + 1}`}
                      disabled={phones.length <= 1}
                      onClick={() =>
                        field.onChange(phones.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => field.onChange([...phones, ""])}
                  disabled={phones.length >= 10}
                >
                  <Plus />
                  Ajouter un téléphone
                </Button>
              </div>
              <FieldError errors={[fieldState.error]} />
            </Field>
          );
        }}
      />

      <Field data-invalid={Boolean(errors.address)}>
        <FieldLabel htmlFor="settings-address">Adresse *</FieldLabel>
        <Input
          id="settings-address"
          placeholder="Kalaban Coura, Bamako, Mali"
          aria-invalid={Boolean(errors.address)}
          {...register("address")}
        />
        <FieldError errors={[errors.address]} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.rccm)}>
          <FieldLabel htmlFor="settings-rccm">RCCM</FieldLabel>
          <Input
            id="settings-rccm"
            placeholder="MA.BKO.2022.B.1621"
            aria-invalid={Boolean(errors.rccm)}
            {...register("rccm")}
          />
          <FieldError errors={[errors.rccm]} />
        </Field>

        <Field data-invalid={Boolean(errors.whatsapp)}>
          <FieldLabel htmlFor="settings-whatsapp">WhatsApp</FieldLabel>
          <Input
            id="settings-whatsapp"
            placeholder="22378735318"
            aria-invalid={Boolean(errors.whatsapp)}
            {...register("whatsapp")}
          />
          <FieldError errors={[errors.whatsapp]} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.city)}>
          <FieldLabel htmlFor="settings-city">Ville</FieldLabel>
          <Input
            id="settings-city"
            placeholder="Bamako"
            aria-invalid={Boolean(errors.city)}
            {...register("city")}
          />
          <FieldError errors={[errors.city]} />
        </Field>

        <Field data-invalid={Boolean(errors.openingHours)}>
          <FieldLabel htmlFor="settings-opening-hours">
            Horaires d’ouverture
          </FieldLabel>
          <Input
            id="settings-opening-hours"
            placeholder="Lundi – Vendredi : 08h00 – 18h00"
            aria-invalid={Boolean(errors.openingHours)}
            {...register("openingHours")}
          />
          <FieldError errors={[errors.openingHours]} />
        </Field>

        <Field data-invalid={Boolean(errors.ninea)}>
          <FieldLabel htmlFor="settings-ninea">NINEA</FieldLabel>
          <Input
            id="settings-ninea"
            placeholder="NINEA"
            aria-invalid={Boolean(errors.ninea)}
            {...register("ninea")}
          />
          <FieldError errors={[errors.ninea]} />
        </Field>
      </div>
    </div>
  );
}
