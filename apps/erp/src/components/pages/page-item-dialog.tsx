"use client";

import { isAxiosError } from "axios";
import {
  CircleAlertIcon,
  FileTextIcon,
  ImageIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import type { PageItem, PublicMedia } from "@scom/shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import RichTextEditor from "@/components/rich-text-editor";
import { uploadPageMedia } from "@/lib/pages";

interface PageItemDialogProps {
  slug: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: PageItem | null;
  onSave: (item: PageItem) => void;
}

const EMPTY_ITEM: PageItem = {
  tag: null,
  title: "",
  description: null,
  label: null,
  href: null,
  youtubeLink: null,
  image: null,
  document: null,
};

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
const DOCUMENT_ACCEPT = "application/pdf";

function getUploadError(error: unknown): string {
  if (isAxiosError(error)) {
    const payload = error.response?.data;
    if (
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload
    ) {
      const message = payload.message;
      if (Array.isArray(message)) return message.join(" ");
      if (typeof message === "string") return message;
    }
    if (error.code === "ERR_NETWORK")
      return "Impossible de joindre le serveur.";
  }
  return "L’envoi du fichier a échoué. Réessayez.";
}

function MediaField({
  label,
  slug,
  value,
  accept,
  kind,
  disabled,
  onChange,
}: {
  label: string;
  slug: string;
  value: PublicMedia | null;
  accept: string;
  kind: "image" | "document";
  disabled?: boolean;
  onChange: (media: PublicMedia | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<File | null>(null);

  async function upload(file: File) {
    setError(null);
    setPending(file);
    setIsUploading(true);
    try {
      const media = await uploadPageMedia(slug, file, label);
      onChange(media);
    } catch (err) {
      setError(getUploadError(err));
    } finally {
      setIsUploading(false);
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void upload(file);
    event.target.value = "";
  }

  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex flex-col gap-2 border border-dashed border-border p-3">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={handleChange}
          disabled={disabled || isUploading}
          aria-label={label}
        />

        {value ? (
          <div className="flex items-center gap-3">
            {kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.url}
                alt={value.alt ?? label}
                className="size-12 shrink-0 object-cover"
              />
            ) : (
              <FileTextIcon
                aria-hidden="true"
                className="text-muted-foreground size-5 shrink-0"
              />
            )}
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-sm font-medium">
                {value.alt ??
                  (kind === "image" ? "Image ajoutée" : "PDF ajouté")}
              </p>
              <a
                href={value.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground truncate text-xs underline"
              >
                {value.url}
              </a>
            </div>
            <div className="ml-auto flex gap-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={disabled || isUploading}
                onClick={() => inputRef.current?.click()}
              >
                <UploadIcon />
                Changer
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Retirer ${label.toLowerCase()}`}
                disabled={disabled || isUploading}
                onClick={() => onChange(null)}
              >
                <Trash2Icon />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {kind === "image" ? (
                <ImageIcon
                  aria-hidden="true"
                  className="text-muted-foreground size-5"
                />
              ) : (
                <FileTextIcon
                  aria-hidden="true"
                  className="text-muted-foreground size-5"
                />
              )}
              <p className="text-muted-foreground text-xs">
                {kind === "image"
                  ? "JPG, PNG, WebP, AVIF ou GIF · 5 Mo max"
                  : "PDF uniquement · 20 Mo max"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled || isUploading}
              onClick={() => inputRef.current?.click()}
            >
              <UploadIcon />
              Parcourir
            </Button>
          </div>
        )}
      </div>

      {isUploading ? (
        <p
          className="text-muted-foreground text-xs"
          role="status"
          aria-live="polite"
        >
          Envoi en cours…
        </p>
      ) : null}

      {error ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Échec de l’envoi</AlertTitle>
          <AlertDescription>
            <p>{error}</p>
            <Button
              type="button"
              size="sm"
              disabled={isUploading}
              onClick={() => {
                if (pending) void upload(pending);
              }}
            >
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}
      <FieldDescription>
        Stocké dans le bucket sous{" "}
        <span className="font-mono">{slug}/mediaId</span>.
      </FieldDescription>
    </Field>
  );
}

export function PageItemDialog({
  slug,
  open,
  onOpenChange,
  value,
  onSave,
}: PageItemDialogProps) {
  const [draft, setDraft] = useState<PageItem>(value ?? EMPTY_ITEM);

  function handleOpenChange(next: boolean) {
    if (next) setDraft(value ?? EMPTY_ITEM);
    onOpenChange(next);
  }

  function submit() {
    const clean = (v?: string | null) => v?.trim() || null;
    onSave({
      ...draft,
      title: draft.title.trim(),
      tag: clean(draft.tag),
      label: clean(draft.label),
      href: clean(draft.href),
      youtubeLink: clean(draft.youtubeLink),
    });
    onOpenChange(false);
  }
  console.log("Value: ", value);
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[60%]! max-h-[90%]! overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {value ? "Modifier l’élément" : "Ajouter un élément"}
          </DialogTitle>
          <DialogDescription>
            Renseignez le contenu et les médias de cet élément de page.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 w-full">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="page-item-title">Titre *</FieldLabel>
              <Input
                id="page-item-title"
                value={draft.title}
                onChange={(event) =>
                  setDraft({ ...draft, title: event.target.value })
                }
                placeholder="SCOM KIBARU"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="page-item-tag">Tag</FieldLabel>
              <Input
                id="page-item-tag"
                value={draft.tag ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, tag: event.target.value })
                }
                placeholder="Podcast & échanges"
              />
            </Field>
          </div>

          <Field>
            <FieldLabel>Description</FieldLabel>
            <RichTextEditor
              mode="json"
              value={draft.description}
              onChange={(doc) =>
                setDraft({
                  ...draft,
                  description: doc as PageItem["description"],
                })
              }
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <MediaField
              label="Image"
              slug={slug}
              value={draft.image}
              accept={IMAGE_ACCEPT}
              kind="image"
              onChange={(media) => setDraft({ ...draft, image: media })}
            />
            <MediaField
              label="Document PDF"
              slug={slug}
              value={draft.document}
              accept={DOCUMENT_ACCEPT}
              kind="document"
              onChange={(media) => setDraft({ ...draft, document: media })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="page-item-youtube">Lien YouTube</FieldLabel>
              <Input
                id="page-item-youtube"
                type="url"
                value={draft.youtubeLink ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, youtubeLink: event.target.value })
                }
                placeholder="https://www.youtube.com/…"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="page-item-href">Lien</FieldLabel>
              <Input
                id="page-item-href"
                type="url"
                value={draft.href ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, href: event.target.value })
                }
                placeholder="https://…"
              />
            </Field>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Annuler
          </Button>
          <Button type="button" disabled={!draft.title.trim()} onClick={submit}>
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
