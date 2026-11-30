"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const MAX_OFFERINGS = 30;
const MAX_OFFERING_LENGTH = 200;

interface ServiceOfferingsInputProps {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  describedBy?: string;
  invalid?: boolean;
  disabled?: boolean;
}

export function ServiceOfferingsInput({
  id,
  value,
  onChange,
  describedBy,
  invalid,
  disabled,
}: ServiceOfferingsInputProps) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function addOffering() {
    const nextOffering = draft.trim();

    if (!nextOffering) {
      setError("Saisissez une prestation avant de l’ajouter.");
      return;
    }

    if (nextOffering.length > MAX_OFFERING_LENGTH) {
      setError(
        `Une prestation ne peut pas dépasser ${MAX_OFFERING_LENGTH} caractères.`,
      );
      return;
    }

    if (value.length >= MAX_OFFERINGS) {
      setError(`Vous pouvez ajouter au maximum ${MAX_OFFERINGS} prestations.`);
      return;
    }

    if (
      value.some(
        (offering) => offering.toLowerCase() === nextOffering.toLowerCase(),
      )
    ) {
      setError("Cette prestation est déjà ajoutée.");
      return;
    }

    onChange([...value, nextOffering]);
    setDraft("");
    setError(null);
  }

  function removeOffering(index: number) {
    onChange(value.filter((_, offeringIndex) => offeringIndex !== index));
    setError(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            addOffering();
          }}
          placeholder="Ex. Stratégie de communication"
          aria-invalid={invalid || Boolean(error)}
          aria-describedby={describedBy}
          disabled={disabled}
        />
        <Button
          type="button"
          variant="outline"
          onClick={addOffering}
          disabled={disabled || !draft.trim()}
        >
          <PlusIcon />
          Ajouter
        </Button>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((offering, index) => (
            <Badge
              key={`${offering}-${index}`}
              variant="secondary"
              className="gap-1 pr-1"
            >
              {offering}
              <button
                type="button"
                onClick={() => removeOffering(index)}
                aria-label={`Retirer ${offering}`}
                disabled={disabled}
                className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
              >
                <XIcon className="size-3" aria-hidden="true" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Aucune prestation ajoutée pour le moment.
        </p>
      )}

      <FieldError>{error}</FieldError>
    </div>
  );
}
