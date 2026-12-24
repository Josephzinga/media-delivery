"use client";

import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Pencil, Plus, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "../rich-text-editor";
import { LogoUpload } from "./logo-upload";
import type {
  AboutFigureItem,
  AboutTeamItem,
  AboutValueItem,
  SettingsFormValues,
} from "./settings-types";

export function SettingsAboutTab({ isSubmitting }: { isSubmitting: boolean }) {
  const { control, formState } = useFormContext<SettingsFormValues>();
  const { errors } = formState;

  const [valueDialogOpen, setValueDialogOpen] = useState(false);
  const [valueIndex, setValueIndex] = useState<number | null>(null);
  const [valueDraft, setValueDraft] = useState<AboutValueItem>({
    title: "",
    description: "",
  });
  const [figureDialogOpen, setFigureDialogOpen] = useState(false);
  const [figureIndex, setFigureIndex] = useState<number | null>(null);
  const [figureDraft, setFigureDraft] = useState<AboutFigureItem>({
    value: "",
    label: "",
  });
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const [teamIndex, setTeamIndex] = useState<number | null>(null);
  const [teamDraft, setTeamDraft] = useState<AboutTeamItem>({
    photo: null,
    description: "",
  });

  function openValueDialog(index: number | null, items: AboutValueItem[]) {
    setValueIndex(index);
    setValueDraft(
      index === null
        ? { title: "", description: "" }
        : {
            title: items[index]?.title ?? "",
            description: items[index]?.description ?? "",
          },
    );
    setValueDialogOpen(true);
  }

  function commitValue(
    items: AboutValueItem[],
    onChange: (next: AboutValueItem[]) => void,
  ) {
    const entry = {
      title: valueDraft.title.trim(),
      description: valueDraft.description?.trim() || null,
    };
    const next = [...items];
    if (valueIndex === null) next.push(entry);
    else next[valueIndex] = entry;
    onChange(next);
    setValueDialogOpen(false);
  }

  function openFigureDialog(index: number | null, items: AboutFigureItem[]) {
    setFigureIndex(index);
    setFigureDraft(
      index === null
        ? { value: "", label: "" }
        : {
            value: items[index]?.value ?? "",
            label: items[index]?.label ?? "",
          },
    );
    setFigureDialogOpen(true);
  }

  function commitFigure(
    items: AboutFigureItem[],
    onChange: (next: AboutFigureItem[]) => void,
  ) {
    const entry = {
      value: figureDraft.value.trim(),
      label: figureDraft.label.trim(),
    };
    const next = [...items];
    if (figureIndex === null) next.push(entry);
    else next[figureIndex] = entry;
    onChange(next);
    setFigureDialogOpen(false);
  }

  function openTeamDialog(index: number | null, items: AboutTeamItem[]) {
    setTeamIndex(index);
    setTeamDraft(
      index === null
        ? { photo: null, description: "" }
        : {
            photo: items[index]?.photo ?? null,
            description: items[index]?.description ?? "",
          },
    );
    setTeamDialogOpen(true);
  }

  function commitTeam(
    items: AboutTeamItem[],
    onChange: (next: AboutTeamItem[]) => void,
  ) {
    const entry = {
      photo: teamDraft.photo ?? null,
      description: teamDraft.description?.trim() || null,
    };
    const next = [...items];
    if (teamIndex === null) next.push(entry);
    else next[teamIndex] = entry;
    onChange(next);
    setTeamDialogOpen(false);
  }

  return (
    <div className="flex flex-col gap-6 pt-4">
      <Field data-invalid={Boolean(errors.about)}>
        <FieldLabel htmlFor="settings-about">
          Présentation de l’agence
        </FieldLabel>
        <Controller
          control={control}
          name="about"
          render={({ field }) => (
            <RichTextEditor
              mode="json"
              onChange={field.onChange}
              value={field.value ?? null}
            />
          )}
        />
        <FieldDescription>
          Texte affiché sur la page « À propos » du site public.
        </FieldDescription>
        <FieldError errors={[errors.about]} />
      </Field>

      <Controller
        name="whyUs"
        control={control}
        render={({ field, fieldState }) => {
          const items = field.value ?? [];
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Pourquoi choisir SCOM ?</FieldLabel>
              <div className="flex flex-col gap-2">
                {items.map((entry, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Input
                      aria-label={`Point ${index + 1}`}
                      placeholder="Une force de l’agence"
                      value={entry}
                      onChange={(event) => {
                        const next = [...items];
                        next[index] = event.target.value;
                        field.onChange(next);
                      }}
                      onBlur={field.onBlur}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Retirer le point ${index + 1}`}
                      onClick={() =>
                        field.onChange(items.filter((_, i) => i !== index))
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
                  onClick={() => field.onChange([...items, ""])}
                  disabled={items.length >= 10}
                >
                  <Plus />
                  Ajouter un point
                </Button>
              </div>
              <FieldError errors={[fieldState.error]} />
            </Field>
          );
        }}
      />

      <Controller
        name="aboutDetails.values"
        control={control}
        render={({ field }) => {
          const items = (field.value ?? []) as AboutValueItem[];
          return (
            <Field>
              <FieldLabel>Nos valeurs</FieldLabel>
              <div className="flex flex-col gap-2">
                {items.length > 0 ? (
                  items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between gap-2 border border-border p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{item.title}</p>
                        {item.description ? (
                          <p className="text-muted-foreground mt-0.5 text-xs">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Modifier ${item.title}`}
                          onClick={() => openValueDialog(index, items)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Supprimer ${item.title}`}
                          onClick={() =>
                            field.onChange(items.filter((_, i) => i !== index))
                          }
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-xs">
                    Aucune valeur ajoutée.
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openValueDialog(null, items)}
                  disabled={items.length >= 12}
                >
                  <Plus />
                  Ajouter une valeur
                </Button>
              </div>
              <FieldDescription>
                Le titre et la description sont affichés dans la page « À propos
                ».
              </FieldDescription>

              <Dialog open={valueDialogOpen} onOpenChange={setValueDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {valueIndex === null
                        ? "Ajouter une valeur"
                        : "Modifier la valeur"}
                    </DialogTitle>
                    <DialogDescription>
                      Renseignez le titre et la description de la valeur.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4">
                    <Field>
                      <FieldLabel htmlFor="about-value-title">Titre</FieldLabel>
                      <Input
                        id="about-value-title"
                        value={valueDraft.title}
                        onChange={(event) =>
                          setValueDraft({
                            ...valueDraft,
                            title: event.target.value,
                          })
                        }
                        placeholder="Créativité"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="about-value-description">
                        Description
                      </FieldLabel>
                      <Textarea
                        id="about-value-description"
                        rows={3}
                        value={valueDraft.description ?? ""}
                        onChange={(event) =>
                          setValueDraft({
                            ...valueDraft,
                            description: event.target.value,
                          })
                        }
                        placeholder="Ce qui guide notre travail…"
                      />
                    </Field>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setValueDialogOpen(false)}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="button"
                      onClick={() => commitValue(items, field.onChange)}
                    >
                      Enregistrer
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Field>
          );
        }}
      />

      <Controller
        name="aboutDetails.team"
        control={control}
        render={({ field }) => {
          const items = (field.value ?? []) as AboutTeamItem[];
          return (
            <Field>
              <FieldLabel>Photos de l’équipe</FieldLabel>
              <div className="flex flex-col gap-2">
                {items.length > 0 ? (
                  items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between gap-2 border border-border p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {item.description || "Sans description"}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {item.photo ? "Photo ajoutée" : "Aucune photo"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Modifier l'élément ${index + 1}`}
                          onClick={() => openTeamDialog(index, items)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Supprimer l'élément ${index + 1}`}
                          onClick={() =>
                            field.onChange(items.filter((_, i) => i !== index))
                          }
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-xs">
                    Aucune photo ajoutée.
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openTeamDialog(null, items)}
                  disabled={items.length >= 8}
                >
                  <Plus />
                  Ajouter une photo
                </Button>
              </div>
              <FieldDescription>
                Ajoutez une image et sa description, comme pour les valeurs.
              </FieldDescription>

              <Dialog open={teamDialogOpen} onOpenChange={setTeamDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {teamIndex === null
                        ? "Ajouter une photo"
                        : "Modifier la photo"}
                    </DialogTitle>
                    <DialogDescription>
                      Choisissez une image et décrivez-la.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4">
                    <LogoUpload
                      value={teamDraft.photo ?? null}
                      alt="Équipe SCOM"
                      label="Photo"
                      onChange={(media) =>
                        setTeamDraft({ ...teamDraft, photo: media })
                      }
                      disabled={isSubmitting}
                    />
                    <Field>
                      <FieldLabel htmlFor="about-team-item-description">
                        Description de l’image
                      </FieldLabel>
                      <Textarea
                        id="about-team-item-description"
                        rows={3}
                        value={teamDraft.description ?? ""}
                        onChange={(event) =>
                          setTeamDraft({
                            ...teamDraft,
                            description: event.target.value,
                          })
                        }
                        placeholder="Décrivez cette photo…"
                      />
                    </Field>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setTeamDialogOpen(false)}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="button"
                      onClick={() => commitTeam(items, field.onChange)}
                    >
                      Enregistrer
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Field>
          );
        }}
      />

      <Controller
        name="aboutDetails.keyFigures"
        control={control}
        render={({ field }) => {
          const items = (field.value ?? []) as AboutFigureItem[];
          return (
            <Field>
              <FieldLabel>Chiffres clés</FieldLabel>
              <div className="flex flex-col gap-2">
                {items.length > 0 ? (
                  items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between gap-2 border border-border p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{item.value}</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {item.label}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Modifier le chiffre ${item.value}`}
                          onClick={() => openFigureDialog(index, items)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Supprimer le chiffre ${item.value}`}
                          onClick={() =>
                            field.onChange(items.filter((_, i) => i !== index))
                          }
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-xs">
                    Aucun chiffre clé ajouté.
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openFigureDialog(null, items)}
                  disabled={items.length >= 8}
                >
                  <Plus />
                  Ajouter un chiffre clé
                </Button>
              </div>

              <Dialog
                open={figureDialogOpen}
                onOpenChange={setFigureDialogOpen}
              >
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {figureIndex === null
                        ? "Ajouter un chiffre clé"
                        : "Modifier le chiffre clé"}
                    </DialogTitle>
                    <DialogDescription>
                      Saisissez la valeur et son libellé.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4">
                    <Field>
                      <FieldLabel htmlFor="about-figure-value">
                        Valeur
                      </FieldLabel>
                      <Input
                        id="about-figure-value"
                        value={figureDraft.value}
                        onChange={(event) =>
                          setFigureDraft({
                            ...figureDraft,
                            value: event.target.value,
                          })
                        }
                        placeholder="15 ans"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="about-figure-label">
                        Libellé
                      </FieldLabel>
                      <Input
                        id="about-figure-label"
                        value={figureDraft.label}
                        onChange={(event) =>
                          setFigureDraft({
                            ...figureDraft,
                            label: event.target.value,
                          })
                        }
                        placeholder="d’expérience"
                      />
                    </Field>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setFigureDialogOpen(false)}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="button"
                      onClick={() => commitFigure(items, field.onChange)}
                    >
                      Enregistrer
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Field>
          );
        }}
      />
    </div>
  );
}
