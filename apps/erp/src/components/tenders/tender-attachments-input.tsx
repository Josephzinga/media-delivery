"use client";

import type { PublicMedia } from "@scom/shared";
import { isAxiosError } from "axios";
import {
  CircleAlertIcon,
  CloudUploadIcon,
  FileTextIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFileUpload, type FileWithPreview } from "@/hooks/use-file-upload";
import { api } from "@/lib/axios";

export interface TenderAttachmentValue {
  mediaId: string;
  label: string | null;
  media?: PublicMedia | null;
}

interface TenderAttachmentsInputProps {
  value: TenderAttachmentValue[];
  onChange: (value: TenderAttachmentValue[]) => void;
  disabled?: boolean;
}

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

function getUploadErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const payload = error.response?.data;
    if (typeof payload === "object" && payload !== null && "message" in payload) {
      const message = payload.message;
      if (Array.isArray(message)) return message.join(" ");
      if (typeof message === "string") return message;
    }
    if (error.code === "ERR_NETWORK") {
      return "Impossible de joindre le serveur. Vérifiez que l’API est démarrée.";
    }
  }
  return "L’envoi de la pièce jointe a échoué. Réessayez.";
}

function translateValidationError(message: string): string {
  if (message.includes("maximum size")) {
    return "Une pièce jointe dépasse la taille maximale de 5 Mo.";
  }
  if (message.includes("not an accepted file type")) {
    return "Format non pris en charge. Utilisez une image JPG, PNG, WebP, AVIF ou GIF.";
  }
  return message;
}

export function TenderAttachmentsInput({
  value,
  onChange,
  disabled,
}: TenderAttachmentsInputProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [failedFiles, setFailedFiles] = useState<File[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isBusy = Boolean(disabled) || isUploading;

  async function uploadFiles(files: File[]) {
    setUploadError(null);
    setFailedFiles([]);
    setStatusMessage(null);
    setIsUploading(true);

    const uploaded: TenderAttachmentValue[] = [];
    const failed: File[] = [];
    let lastError: string | null = null;

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const { data } = await api.post<PublicMedia>("/cms/media", formData);
        uploaded.push({
          mediaId: data.id,
          label: file.name.replace(/\.[^.]+$/, ""),
          media: data,
        });
      } catch (error) {
        failed.push(file);
        lastError = getUploadErrorMessage(error);
      }
    }

    if (uploaded.length > 0) {
      onChange([...value, ...uploaded]);
      setStatusMessage(
        `${uploaded.length} pièce${uploaded.length > 1 ? "s" : ""} jointe${uploaded.length > 1 ? "s" : ""} ajoutée${uploaded.length > 1 ? "s" : ""}.`,
      );
    }
    if (failed.length > 0) {
      setFailedFiles(failed);
      setUploadError(lastError ?? "L’envoi a échoué.");
    }
    setIsUploading(false);
  }

  const [
    { isDragging, errors },
    {
      clearFiles,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles: 20,
    maxSize: MAX_SIZE,
    accept: ACCEPT,
    multiple: true,
    onFilesAdded: (files: FileWithPreview[]) => {
      const selected = files
        .map((item) => item.file)
        .filter((file): file is File => file instanceof File);
      if (selected.length > 0) void uploadFiles(selected);
    },
  });

  function updateLabel(mediaId: string, label: string) {
    onChange(
      value.map((attachment) =>
        attachment.mediaId === mediaId ? { ...attachment, label } : attachment,
      ),
    );
  }

  function removeAttachment(mediaId: string) {
    clearFiles();
    onChange(value.filter((attachment) => attachment.mediaId !== mediaId));
  }

  function retryUpload() {
    if (failedFiles.length > 0) void uploadFiles(failedFiles);
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`relative flex flex-col gap-3 border border-dashed p-4 transition-colors duration-200 ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary"
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          {...getInputProps({ disabled: isBusy, accept: ACCEPT, multiple: true })}
          className="sr-only"
        />

        <div className="flex items-center gap-3">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
            <CloudUploadIcon className="size-5" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm font-medium">Ajouter des pièces jointes</p>
            <p className="text-muted-foreground text-xs">
              Glissez-déposez des images ou cliquez pour parcourir. JPG, PNG, WebP, AVIF,
              GIF · 5 Mo maximum par fichier.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto shrink-0"
            onClick={openFileDialog}
            disabled={isBusy}
          >
            <UploadIcon />
            Parcourir
          </Button>
        </div>
      </div>

      {isUploading ? (
        <p className="text-muted-foreground text-sm" role="status" aria-live="polite">
          Envoi des pièces jointes en cours…
        </p>
      ) : null}

      {statusMessage ? (
        <p className="text-sm" role="status" aria-live="polite">
          {statusMessage}
        </p>
      ) : null}

      {value.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {value.map((attachment) => (
            <li
              key={attachment.mediaId}
              className="flex flex-wrap items-center gap-2 border-b border-border pb-2 last:border-b-0 last:pb-0"
            >
              {attachment.media?.url &&
              attachment.media.kind === "IMAGE" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={attachment.media.url}
                  alt=""
                  className="size-10 shrink-0 object-cover"
                />
              ) : (
                <FileTextIcon
                  aria-hidden="true"
                  className="text-muted-foreground size-5 shrink-0"
                />
              )}
              <label
                htmlFor={`tender-attachment-${attachment.mediaId}`}
                className="sr-only"
              >
                Libellé de la pièce jointe
              </label>
              <Input
                id={`tender-attachment-${attachment.mediaId}`}
                value={attachment.label ?? ""}
                onChange={(event) => updateLabel(attachment.mediaId, event.target.value)}
                placeholder="Libellé affiché sur le site public"
                disabled={isBusy}
                className="min-w-48 flex-1"
              />
              {attachment.media?.url ? (
                <a
                  href={attachment.media.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline"
                >
                  Voir
                </a>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Retirer la pièce jointe ${attachment.label ?? attachment.mediaId}`}
                disabled={isBusy}
                onClick={() => removeAttachment(attachment.mediaId)}
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-xs">
          Aucune pièce jointe. Ajoutez les documents à télécharger par les candidats.
        </p>
      )}

      {errors.length > 0 ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Image non valide</AlertTitle>
          <AlertDescription>
            {errors.map((error) => (
              <p key={error}>{translateValidationError(error)}</p>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}

      {uploadError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Échec de l’envoi</AlertTitle>
          <AlertDescription>
            <p>{uploadError}</p>
            <Button type="button" size="sm" onClick={retryUpload} disabled={isUploading}>
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
