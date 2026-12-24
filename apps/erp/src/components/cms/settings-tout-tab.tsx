"use client";

import { useFormContext, useWatch } from "react-hook-form";
import type { PublicSettings } from "@scom/shared";
import {
  HOME_SECTIONS,
  SOCIAL_FIELDS,
  type SettingsFormValues,
} from "./settings-types";

function aboutToText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (!value || typeof value !== "object") return "";
  const node = value as { text?: string; content?: unknown[] };
  if (typeof node.text === "string") return node.text;
  return (node.content ?? [])
    .map(aboutToText)
    .filter(Boolean)
    .join(" ");
}

export function SettingsToutTab() {
  const { control } = useFormContext<SettingsFormValues>();
  const values = useWatch({ control });

  return (
    <dl className="grid gap-4 pt-4 sm:grid-cols-2">
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Nom de l’agence</dt>
        <dd className="text-sm font-medium break-words">
          {values.agencyName || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Slogan</dt>
        <dd className="text-sm font-medium break-words">
          {values.slogan || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Présentation courte</dt>
        <dd className="text-sm font-medium break-words">
          {values.shortPresentation || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Logo</dt>
        <dd className="text-sm font-medium break-all">
          {values.logo?.url ?? "Aucun logo"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">E-mail</dt>
        <dd className="text-sm font-medium break-words">
          {values.email || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Téléphones</dt>
        <dd className="text-sm font-medium break-words">
          {values.phones?.filter(Boolean).join(", ") || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Adresse</dt>
        <dd className="text-sm font-medium break-words">
          {values.address || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">RCCM</dt>
        <dd className="text-sm font-medium break-words">
          {values.rccm || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">WhatsApp</dt>
        <dd className="text-sm font-medium break-words">
          {values.whatsapp || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">Ville</dt>
        <dd className="text-sm font-medium break-words">
          {values.city || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">
          Horaires d’ouverture
        </dt>
        <dd className="text-sm font-medium break-words">
          {values.openingHours || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">NINEA</dt>
        <dd className="text-sm font-medium break-words">
          {values.ninea || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">À propos</dt>
        <dd className="text-sm font-medium break-words">
          {aboutToText(values.about) || "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">
          Pourquoi choisir SCOM ?
        </dt>
        <dd className="text-sm font-medium break-words">
          {values.whyUs?.length ? values.whyUs.join(", ") : "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">À propos · Valeurs</dt>
        <dd className="text-sm font-medium break-words">
          {values.aboutDetails?.values?.length
            ? values.aboutDetails.values.map((item) => item.title).join(", ")
            : "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">À propos · Équipe</dt>
        <dd className="text-sm font-medium break-words">
          {values.aboutDetails?.team?.length
            ? values.aboutDetails.team
                .map((item) => item.description || "Photo")
                .join(", ")
            : "—"}
        </dd>
      </div>
      <div className="flex flex-col gap-0.5">
        <dt className="text-muted-foreground text-xs">
          À propos · Chiffres clés
        </dt>
        <dd className="text-sm font-medium break-words">
          {values.aboutDetails?.keyFigures?.length
            ? values.aboutDetails.keyFigures
                .map((item) => `${item.value} (${item.label})`)
                .join(", ")
            : "—"}
        </dd>
      </div>
      {HOME_SECTIONS.map(({ key, label }) => {
        const section = values.home?.[key];
        return (
          <div key={key} className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground text-xs">Accueil · {label}</dt>
            <dd className="text-sm font-medium break-words">
              {section?.title || "—"}
              {section?.description ? ` — ${section.description}` : ""}
            </dd>
          </div>
        );
      })}
      {SOCIAL_FIELDS.map((item) => {
        const key = item.name.replace(
          "socials.",
          "",
        ) as keyof PublicSettings["socials"];
        return (
          <div key={item.name} className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground text-xs">{item.label}</dt>
            <dd className="text-sm font-medium break-all">
              {values.socials?.[key] || "—"}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
