"use client";

import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

export function PageForm() {
  return (
    <div>
      <form>
        <Field>
          <FieldLabel>Nom de la page</FieldLabel>
          <Input type="text" placeholder="Nom de la page" />
        </Field>
      </form>
    </div>
  );
}
