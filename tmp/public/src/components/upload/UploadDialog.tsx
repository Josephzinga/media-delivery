import React from 'react'
import { useState, useRef, useCallback } from "react";
import { Upload, X, FileVideo, AlertCircle, CheckCircle } from "lucide-react";
import {
  initUpload,
  uploadChunk,
  completeUpload,
  createMedia,
} from "@/lib/api";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {Dialog, DialogContent} from "@/components/ui/dialog";
import {useBucketStore} from "@/stores/bucket";
import {Field, FieldGroup, FieldLabel} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";

interface UploadProgress {
  fileName: string;
  progress: number;
  status: "pending" | "uploading" | "processing" | "completed" | "error";
  error?: string;
}

const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB

const uploadMediaSchema = z.object({
  title: z.string("Le titre est obligatoire."),
  description: z.string().optional(),
  projectId: z.string().optional(),
  key: z.string("Le chemin du fichier est obligatoire.")
})

type UploadMediaType = z.infer<typeof uploadMediaSchema>

export default function UploadDialog({
  onUploadComplete,
}: {
  onUploadComplete: () => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {openUploadDialog, setOpenUploadDialog} = useBucketStore()
  const {handleSubmit, register, formState: {isSubmitting, isValid}} = useForm<UploadMediaType>({
    resolver: zodResolver(uploadMediaSchema)
  })

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach((file) => handleFile(file));
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => handleFile(file));
  };

  async function handleFile(file: File) {
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }

    const uploadId = Math.random().toString(36).substring(7);
    setUploads((prev) => [
      ...prev,
      {
        fileName: file.name,
        progress: 0,
        status: "pending",
      },
    ]);

    try {
      // 1. Creer le media dans la DB
      const mimeType = file.type || "video/mp4";
      const mediaType = mimeType.startsWith("video/")
        ? "video"
        : mimeType.startsWith("audio/")
          ? "audio"
          : mimeType.startsWith("image/")
            ? "image"
            : "document";

      const media = await createMedia(
        title || file.name,
        description,
        mediaType,
      );

      // 2. Initialiser l'upload
      const session = await initUpload(
        file.name,
        file.size,
        mimeType,
        media.id,
      );

      // 3. Uploader les chunks
      const totalChunks = session.total_chunks as number;
      for (let i = 0; i < totalChunks; i++) {
        const start = i * session.chunk_size;
        const end = Math.min(start + session.chunk_size, file.size);
        const chunk = file.slice(start, end);

        await uploadChunk(session.upload_id, i , chunk);
        const progress = Math.round(((i + 1) / totalChunks) * 100);
        setUploads((prev) =>
          prev.map((u) =>
            u.fileName === file.name
              ? { ...u, progress, status: "uploading" }
              : u,
          ),
        );
      }

      // 4. Finaliser
      await completeUpload(session.upload_id);

      setUploads((prev) =>
        prev.map((u) =>
          u.fileName === file.name
            ? { ...u, progress: 100, status: "completed" }
            : u,
        ),
      );

      onUploadComplete();
    } catch (err: any) {
      setUploads((prev) =>
        prev.map((u) =>
          u.fileName === file.name
            ? { ...u, status: "error", error: err.message }
            : u,
        ),
      );
    }
  }

  return (
    <Dialog open={openUploadDialog} onOpenChange={setOpenUploadDialog}>
      {/* Zone de drop */}
      <DialogContent className="p-6 space-y-4 lg:w-[50rem]! max-w-lg w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 max-h-sm flex flex-col items-center justify-center pt-4 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-primary-500 bg-primary-500/10"
            : "border-slate-700 hover:border-slate-500 bg-dark-800/30"
        }`}
      >
        <Input
          ref={fileInputRef}
          type="file"
          multiple
          accept="video/*,audio/*,image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-600/10 mb-4">
          <Upload className="w-7 h-7 text-primary-400" />
        </div>
        <h3 className="text-lg font-medium mb-2">
          Glissez-deposez vos fichiers ici
        </h3>
        <p className="text-sm dark:text-slate-200 text-slate-700">
          ou cliquez pour selectionner — jusqu a 5GB
        </p>
        <p className="text-xs text-slate-500 mt-2">
          MP4, MOV, AVI, MKV, MP3, WAV, JPG, PNG...
        </p>
      </div>

      {/* Formulaire */}
      <FieldGroup className="space-y-2">
        <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field>
            <FieldLabel htmlFor="title" className="mb-1">Titre</FieldLabel>
            <Input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Titre du media"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="description" className="mb-1">Description</FieldLabel>
            <Input
                id="description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description optionnelle"
            />
          </Field>
        </FieldGroup>
        <Field>
          <FieldLabel>Sélectionner un projet</FieldLabel>
          <Select>
            <SelectTrigger>
              <SelectValue/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem></SelectItem>
            </SelectContent>
          </Select>
        </Field>

      </FieldGroup>
      {/* Liste des uploads en cours */}
      {uploads.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-slate-500">Uploads</h4>
          {uploads.map((upload, idx) => (
            <div
              key={idx}
              className="bg-dark-800/50 border border-slate-700/50 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <FileVideo className="w-5 h-5 text-primary-400" />
                  <span className="text-sm font-medium truncate max-w-[200px]">
                    {upload.fileName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {upload.status === "completed" && (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  )}
                  {upload.status === "error" && (
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  )}
                  <span
                    className={`text-xs font-medium ${
                      upload.status === "completed"
                        ? "text-green-400"
                        : upload.status === "error"
                          ? "text-red-400"
                          : "text-primary-400"
                    }`}
                  >
                    {upload.status === "completed"
                      ? "Termine"
                      : upload.status === "error"
                        ? "Erreur"
                        : upload.status === "processing"
                          ? "Traitement"
                          : `${upload.progress}%`}
                  </span>
                </div>
              </div>

              {upload.status !== "completed" && upload.status !== "error" && (
                <div className="w-full h-2 bg-dark-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-500 rounded-full transition-all duration-300"
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              )}

              {upload.error && (
                <p className="text-xs text-red-400 mt-2">{upload.error}</p>
              )}
            </div>
          ))}
        </div>
      )}
      </DialogContent>
    </Dialog>
  );
}
