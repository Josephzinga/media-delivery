"use client";

import type { PublicMedia } from "@scom/shared";
import { isAxiosError } from "axios";
import {
  CircleAlertIcon,
  ImageIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import { useFileUpload, type FileWithPreview } from "@/hooks/use-file-upload";
import { api } from "@/lib/axios";

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

interface LogoUploadProps {
  value: PublicMedia | null;
  alt?: string;
  label?: string;
  onChange: (media: PublicMedia | null) => void;
  disabled?: boolean;
}

function getUploadErrorMessage(error: unknown): string {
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
    if (error.code === "ERR_NETWORK") {
      return "Impossible de joindre le serveur. Vérifiez que l'API est démarrée.";
    }
  }
  return "L'envoi du logo a échoué. Réessayez.";
}

function translateValidationError(message: string): string {
  if (message.includes("maximum size")) {
    return "Le logo dépasse la taille maximale de 5 Mo.";
  }
  if (message.includes("not an accepted file type")) {
    return "Format non pris en charge. Utilisez une image JPG, PNG, WebP, AVIF ou GIF.";
  }
  return message;
}

export function LogoUpload({
  value,
  alt = "Logo",
  label = "Logo de l’agence",
  onChange,
  disabled,
}: LogoUploadProps) {
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  async function uploadFile(file: File) {
    setUploadError(null);
    setPendingFile(file);
    setIsUploading(true);

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setUploadPreview(objectUrl);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("alt", alt.trim());

    try {
      const { data } = await api.post<PublicMedia>("/cms/media", formData);
      onChange(data);
    } catch (error) {
      setUploadError(getUploadErrorMessage(error));
    } finally {
      setIsUploading(false);
      setUploadPreview(null);
      URL.revokeObjectURL(objectUrl);
      objectUrlRef.current = null;
    }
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
    maxFiles: 1,
    maxSize: MAX_SIZE,
    accept: ACCEPT,
    multiple: false,
    onFilesAdded: (files: FileWithPreview[]) => {
      const file = files[0]?.file;
      if (file instanceof File) void uploadFile(file);
    },
  });

  function removeLogo() {
    clearFiles();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setUploadPreview(null);
    setIsUploading(false);
    setUploadError(null);
    setPendingFile(null);
    onChange(null);
  }

  function retryUpload() {
    if (pendingFile) void uploadFile(pendingFile);
  }

  const preview = uploadPreview ?? value?.url ?? null;
  const isBusy = Boolean(disabled) || isUploading;

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`flex items-center gap-4 border border-dashed p-4 transition-colors duration-200 ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary"
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input {...getInputProps({ disabled: isBusy })} className="sr-only" />

        <div className="bg-muted flex size-24 shrink-0 items-center justify-center overflow-hidden">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt={value?.alt ?? alt}
              className="size-full object-contain"
            />
          ) : (
            <ImageIcon aria-hidden="true" className="text-muted-foreground size-6" />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-muted-foreground text-xs">
            JPG, PNG, WebP, AVIF ou GIF · 5 Mo maximum.
          </p>
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openFileDialog}
              disabled={isBusy}
            >
              <UploadIcon />
              Parcourir
            </Button>
            {value ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={removeLogo}
                disabled={isBusy}
              >
                <Trash2Icon />
                Retirer
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {isUploading ? (
        <p className="text-muted-foreground text-xs" role="status" aria-live="polite">
          Envoi du logo en cours…
        </p>
      ) : null}

      {errors.length > 0 ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Logo non valide</AlertTitle>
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
