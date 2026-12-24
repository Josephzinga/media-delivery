"use client";

import { useFormContext } from "react-hook-form";
import {
  Field,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SOCIAL_FIELDS, type SettingsFormValues } from "./settings-types";

export function SettingsReseauxTab() {
  const { register } = useFormContext<SettingsFormValues>();

  return (
    <div className="grid gap-5 pt-4 sm:grid-cols-2">
      {SOCIAL_FIELDS.map((item) => (
        <Field key={item.name}>
          <FieldLabel htmlFor={`settings-${item.name.replace("socials.", "")}`}>
            {item.label}
          </FieldLabel>
          <Input
            id={`settings-${item.name.replace("socials.", "")}`}
            type="url"
            placeholder={item.placeholder}
            {...register(item.name)}
          />
        </Field>
      ))}
    </div>
  );
}
