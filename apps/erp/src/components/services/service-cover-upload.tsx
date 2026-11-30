"use client";

import type { PublicMedia } from "@scom/shared";
import { isAxiosError } from "axios";
import {
  CircleAlertIcon,
  CloudUploadIcon,
  ImageIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFileUpload, type FileWithPreview } from "@/hooks/use-file-upload";
import { api } from "@/lib/axios";
import { cn } from "@/lib/utils";

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

interface ServiceCoverUploadProps {
  value: PublicMedia | null;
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
      return "Impossible de joindre le serveur. Vérifiez que l’API est démarrée.";
    }
  }

  return "L’envoi de l’image a échoué. Réessayez.";
}

function translateValidationError(message: string): string {
  if (message.includes("maximum size")) {
    return "L’image dépasse la taille maximale de 5 Mo.";
  }
  if (message.includes("not an accepted file type")) {
    return "Format non pris en charge. Utilisez une image JPG, PNG, WebP, AVIF ou GIF.";
  }
  return message;
}

export function ServiceCoverUpload({
  value,
  onChange,
  disabled,
}: ServiceCoverUploadProps) {
  const [preview, setPreview] = useState<string | null>(value?.url ?? null);
  const [imageLoading, setImageLoading] = useState(Boolean(value?.url));
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [altText, setAltText] = useState(value?.alt ?? "");
  const [isSavingAlt, setIsSavingAlt] = useState(false);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setPreview(value?.url ?? null);
    setImageLoading(Boolean(value?.url));
    setAltText(value?.alt ?? "");
  }, [value?.url, value?.alt]);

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
    setUploadProgress(0);
    setImageLoading(true);

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setPreview(objectUrl);

    const formData = new FormData();
    formData.append("file", file);
    if (altText.trim()) formData.append("alt", altText.trim());

    try {
      const { data } = await api.post<PublicMedia>("/cms/media", formData, {
        onUploadProgress: (event) => {
          if (!event.total) return;
          setUploadProgress(
            Math.min(100, Math.round((event.loaded / event.total) * 100)),
          );
        },
      });

      setUploadProgress(100);
      setPendingFile(null);
      setPreview(data.url);
      onChange(data);
    } catch (error) {
      setUploadError(getUploadErrorMessage(error));
      setPreview(value?.url ?? null);
      setImageLoading(Boolean(value?.url));
    } finally {
      setIsUploading(false);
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

  function removeCoverImage() {
    clearFiles();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview(null);
    setImageLoading(false);
    setIsUploading(false);
    setUploadProgress(0);
    setUploadError(null);
    setPendingFile(null);
    setAltText("");
    onChange(null);
  }

  function retryUpload() {
    if (pendingFile) void uploadFile(pendingFile);
  }

  async function saveAlt() {
    if (!value || isBusy || isSavingAlt) return;
    const normalizedAlt = altText.trim();
    if ((value.alt ?? "") === normalizedAlt) return;

    setIsSavingAlt(true);
    setUploadError(null);
    try {
      const { data } = await api.patch<PublicMedia>(
        `/cms/media/${value.id}/alt`,
        { alt: normalizedAlt || null },
      );
      onChange(data);
    } catch (error) {
      setUploadError(getUploadErrorMessage(error));
    } finally {
      setIsSavingAlt(false);
    }
  }

  const hasImage = Boolean(preview);
  const isBusy = disabled || isUploading;

  return (
    <div className="flex w-full flex-col gap-4">
      <div
        className={cn(
          "group relative h-60 overflow-hidden rounded-xl border transition-colors duration-200",
          isDragging
            ? "border-primary bg-primary/5 border-dashed"
            : hasImage
              ? "border-border bg-background hover:border-primary/50"
              : "border-muted-foreground/25 bg-muted/30 hover:border-primary hover:bg-primary/5 border-dashed",
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input {...getInputProps({ disabled: isBusy })} className="sr-only" />

        {hasImage ? (
          <div className="relative aspect-21/9 w-full">
            {imageLoading ? (
              <div className="bg-muted absolute inset-0 flex animate-pulse items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center gap-2">
                  <ImageIcon className="size-5" />
                  <span className="text-sm">Chargement de l’image…</span>
                </div>
              </div>
            ) : null}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview ?? undefined}
              alt={value?.alt ?? "Couverture du service"}
              className={cn(
                "h-full w-full object-cover transition-opacity duration-300",
                imageLoading ? "opacity-0" : "opacity-100",
              )}
              onLoad={() => setImageLoading(false)}
              onError={() => setImageLoading(false)}
            />

            <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/40" />

            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={openFileDialog}
                  size="sm"
                  variant="outline"
                  disabled={isBusy}
                >
                  <UploadIcon />
                  Changer
                </Button>
                <Button
                  type="button"
                  onClick={removeCoverImage}
                  size="sm"
                  disabled={isBusy}
                >
                  <XIcon />
                  Retirer
                </Button>
              </div>
            </div>

            {isUploading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <div className="relative">
                  <svg className="size-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      className="text-white/20"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeDasharray={`${2 * Math.PI * 28}`}
                      strokeDashoffset={`${2 * Math.PI * 28 * (1 - uploadProgress / 100)}`}
                      className="text-white transition-[stroke-dashoffset] duration-300"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-medium text-white tabular-nums">
                      {Math.round(uploadProgress)}%
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div
            className="flex aspect-6 w-full cursor-pointer flex-col items-center justify-center gap-4 p-6 text-center"
            onClick={() => {
              if (!isBusy) openFileDialog();
            }}
          >
            <div className="bg-primary/10 rounded-full p-3">
              <CloudUploadIcon className="text-primary size-8" />
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-semibold">
                Ajouter une image de couverture
              </h3>
              <p className="text-muted-foreground text-sm">
                Glissez-déposez une image ici, ou cliquez pour parcourir.
              </p>
              <p className="text-muted-foreground text-xs">
                Format recommandé : 1200 × 514 px • Taille max : 5 Mo
              </p>
            </div>

            <Button type="button" variant="outline" size="sm" disabled={isBusy}>
              <ImageIcon />
              Parcourir les fichiers
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="service-cover-alt" className="text-sm font-medium">
          Texte alternatif
        </label>
        <Input
          id="service-cover-alt"
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          onBlur={() => {
            if (value) void saveAlt();
          }}
          placeholder="Décrivez l’image pour l’accessibilité"
          disabled={isBusy || isSavingAlt}
        />
        <p className="text-muted-foreground text-xs">
          {value
            ? "Le texte alternatif est enregistré automatiquement lorsque vous quittez le champ."
            : "Ce texte sera associé à l’image lors de l’envoi."}
        </p>
      </div>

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
            <Button
              type="button"
              onClick={retryUpload}
              size="sm"
              disabled={isUploading}
            >
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="mb-2 text-sm font-medium">
          Guide de l’image de couverture
        </h4>
        <ul className="text-muted-foreground space-y-1 text-xs">
          <li>• Utilisez une image nette, bien éclairée et cadrée.</li>
          <li>
            • Ratio recommandé : 21:9 pour un rendu optimal sur le site public.
          </li>
          <li>• Évitez de placer du texte important près des bords.</li>
          <li>• Formats acceptés : JPG, PNG, WebP, AVIF, GIF.</li>
        </ul>
      </div>
    </div>
  );
}
