"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Plus, Save, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { publicSettingsSchema, type PublicSettings } from "@scom/shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { api } from "@/lib/axios";
import { LogoUpload } from "./logo-upload";

interface SettingsFormProps {
  settings: PublicSettings;
  onSaved: () => void;
}

type SettingsFormValues = z.input<typeof publicSettingsSchema>;

const SOCIAL_FIELDS: {
  name: `socials.${keyof PublicSettings["socials"]}`;
  label: string;
  placeholder: string;
}[] = [
  {
    name: "socials.facebook",
    label: "Facebook",
    placeholder: "https://www.facebook.com/…",
  },
  {
    name: "socials.instagram",
    label: "Instagram",
    placeholder: "https://www.instagram.com/…",
  },
  {
    name: "socials.tiktok",
    label: "TikTok",
    placeholder: "https://www.tiktok.com/…",
  },
  {
    name: "socials.x",
    label: "X",
    placeholder: "https://x.com/…",
  },
  {
    name: "socials.youtube",
    label: "YouTube",
    placeholder: "https://www.youtube.com/…",
  },
];

type HomeKey = keyof NonNullable<PublicSettings["home"]>;

const HOME_SECTIONS: { key: HomeKey; label: string }[] = [
  { key: "services", label: "Domaines d'expertise" },
  { key: "realisations", label: "Réalisations" },
  { key: "tenders", label: "Appels d'offres" },
  { key: "articles", label: "Actualités" },
  { key: "cta", label: "Appel à l’action" },
];

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "La sauvegarde des paramètres a échoué.";
  }
  const message = "message" in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string") return message;
  return "La sauvegarde des paramètres a échoué.";
}

export function SettingsForm({ settings, onSaved }: SettingsFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const homeDefaults = (key: HomeKey) => ({
    eyebrow: settings.home?.[key]?.eyebrow ?? "",
    title: settings.home?.[key]?.title ?? "",
    description: settings.home?.[key]?.description ?? "",
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(publicSettingsSchema),
    mode: "onBlur",
    defaultValues: {
      logo: settings.logo ?? null,
      agencyName: settings.agencyName ?? "",
      slogan: settings.slogan ?? "",
      shortPresentation: settings.shortPresentation ?? "",
      about: settings.about ?? "",
      home: {
        services: homeDefaults("services"),
        realisations: homeDefaults("realisations"),
        tenders: homeDefaults("tenders"),
        articles: homeDefaults("articles"),
        cta: homeDefaults("cta"),
      },
      phones: settings.phones?.length ? settings.phones : [""],
      email: settings.email ?? "",
      address: settings.address ?? "",
      rccm: settings.rccm ?? "",
      whatsapp: settings.whatsapp ?? "",
      socials: {
        facebook: settings.socials?.facebook ?? "",
        instagram: settings.socials?.instagram ?? "",
        tiktok: settings.socials?.tiktok ?? "",
        x: settings.socials?.x ?? "",
        youtube: settings.socials?.youtube ?? "",
      },
    },
  });

  const values = useWatch({ control });

  async function onSubmit(values: SettingsFormValues) {
    setSubmitError(null);
    const cleanHomeSection = (key: HomeKey) => ({
      eyebrow: values.home?.[key]?.eyebrow?.trim() || null,
      title: values.home?.[key]?.title?.trim() || null,
      description: values.home?.[key]?.description?.trim() || null,
    });

    const payload = {
      ...values,
      home: {
        services: cleanHomeSection("services"),
        realisations: cleanHomeSection("realisations"),
        tenders: cleanHomeSection("tenders"),
        articles: cleanHomeSection("articles"),
        cta: cleanHomeSection("cta"),
      },
      shortPresentation: values.shortPresentation?.trim() || null,
      about: values.about?.trim() || null,
      rccm: values.rccm?.trim() || null,
      whatsapp: values.whatsapp?.trim() || null,
      socials: {
        facebook: values.socials.facebook?.trim() || null,
        instagram: values.socials.instagram?.trim() || null,
        tiktok: values.socials.tiktok?.trim() || null,
        x: values.socials.x?.trim() || null,
        youtube: values.socials.youtube?.trim() || null,
      },
    };

    try {
      await toast.promise(api.put("/cms/settings", payload), {
        loading: "Enregistrement en cours…",
        success: "Paramètres mis à jour",
        error: (error) =>
          getErrorMessage(isAxiosError(error) ? error.response?.data : error),
      });
      onSaved();
    } catch (error) {
      setSubmitError(
        getErrorMessage(isAxiosError(error) ? error.response?.data : error),
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Paramètres du site</CardTitle>
        <CardDescription>
          Les modifications sont visibles immédiatement sur le site public.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-6"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {submitError ? (
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>Enregistrement impossible</AlertTitle>
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          ) : null}

          <Tabs defaultValue="entreprise" className="flex flex-col gap-4">
            <TabsList className="flex h-10 gap-4">
              <TabsTrigger value="entreprise">Entreprise</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
              <TabsTrigger value="apropos">À propos</TabsTrigger>
              <TabsTrigger value="reseaux">Réseaux sociaux</TabsTrigger>
              <TabsTrigger value="accueil">Accueil</TabsTrigger>
              <TabsTrigger value="tous">Voir tout</TabsTrigger>
            </TabsList>

            <TabsContent value="entreprise">
              <div className="flex flex-col gap-5 pt-4">
                <Field data-invalid={Boolean(errors.agencyName)}>
                  <FieldLabel htmlFor="settings-agency-name">
                    Nom de l’agence *
                  </FieldLabel>
                  <Input
                    id="settings-agency-name"
                    placeholder="SCOM"
                    aria-invalid={Boolean(errors.agencyName)}
                    {...register("agencyName")}
                  />
                  <FieldError errors={[errors.agencyName]} />
                </Field>

                <Field data-invalid={Boolean(errors.slogan)}>
                  <FieldLabel htmlFor="settings-slogan">Slogan *</FieldLabel>
                  <Input
                    id="settings-slogan"
                    placeholder="Au cœur de votre visibilité"
                    aria-invalid={Boolean(errors.slogan)}
                    {...register("slogan")}
                  />
                  <FieldError errors={[errors.slogan]} />
                </Field>

                <Field data-invalid={Boolean(errors.shortPresentation)}>
                  <FieldLabel htmlFor="settings-short-presentation">
                    Présentation courte
                  </FieldLabel>
                  <Textarea
                    id="settings-short-presentation"
                    rows={3}
                    placeholder="Une phrase qui présente l’agence en quelques mots."
                    aria-invalid={Boolean(errors.shortPresentation)}
                    {...register("shortPresentation")}
                  />
                  <FieldDescription>
                    Utilisée dans l’en-tête et les résumés du site public.
                  </FieldDescription>
                  <FieldError errors={[errors.shortPresentation]} />
                </Field>

                <Controller
                  name="logo"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel>Logo</FieldLabel>
                      <LogoUpload
                        value={field.value ?? null}
                        alt={values.agencyName || "Logo SCOM"}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                      <FieldDescription>
                        Format carré ou transparent recommandé, 5 Mo maximum.
                      </FieldDescription>
                    </Field>
                  )}
                />
              </div>
            </TabsContent>

            <TabsContent value="contact">
              <div className="flex flex-col gap-5 pt-4">
                <Field data-invalid={Boolean(errors.email)}>
                  <FieldLabel htmlFor="settings-email">E-mail *</FieldLabel>
                  <Input
                    id="settings-email"
                    type="email"
                    placeholder="contact@agence.org"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email")}
                  />
                  <FieldError errors={[errors.email]} />
                </Field>

                <Controller
                  name="phones"
                  control={control}
                  render={({ field, fieldState }) => {
                    const phones = field.value ?? [];
                    return (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Téléphones</FieldLabel>
                        <div className="flex flex-col gap-2">
                          {phones.map((phone, index) => (
                            <div key={index} className="flex items-start gap-2">
                              <Input
                                aria-label={`Téléphone ${index + 1}`}
                                placeholder="+223 78 00 00 00"
                                value={phone}
                                onChange={(event) => {
                                  const next = [...phones];
                                  next[index] = event.target.value;
                                  field.onChange(next);
                                }}
                                onBlur={field.onBlur}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Retirer le téléphone ${index + 1}`}
                                disabled={phones.length <= 1}
                                onClick={() =>
                                  field.onChange(
                                    phones.filter((_, i) => i !== index),
                                  )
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
                            onClick={() => field.onChange([...phones, ""])}
                            disabled={phones.length >= 10}
                          >
                            <Plus />
                            Ajouter un téléphone
                          </Button>
                        </div>
                        <FieldError errors={[fieldState.error]} />
                      </Field>
                    );
                  }}
                />

                <Field data-invalid={Boolean(errors.address)}>
                  <FieldLabel htmlFor="settings-address">Adresse *</FieldLabel>
                  <Input
                    id="settings-address"
                    placeholder="Kalaban Coura, Bamako, Mali"
                    aria-invalid={Boolean(errors.address)}
                    {...register("address")}
                  />
                  <FieldError errors={[errors.address]} />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.rccm)}>
                    <FieldLabel htmlFor="settings-rccm">RCCM</FieldLabel>
                    <Input
                      id="settings-rccm"
                      placeholder="MA.BKO.2022.B.1621"
                      aria-invalid={Boolean(errors.rccm)}
                      {...register("rccm")}
                    />
                    <FieldError errors={[errors.rccm]} />
                  </Field>

                  <Field data-invalid={Boolean(errors.whatsapp)}>
                    <FieldLabel htmlFor="settings-whatsapp">
                      WhatsApp
                    </FieldLabel>
                    <Input
                      id="settings-whatsapp"
                      placeholder="22378735318"
                      aria-invalid={Boolean(errors.whatsapp)}
                      {...register("whatsapp")}
                    />
                    <FieldError errors={[errors.whatsapp]} />
                  </Field>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="apropos">
              <div className="flex flex-col gap-2 pt-4">
                <Field data-invalid={Boolean(errors.about)}>
                  <FieldLabel htmlFor="settings-about">
                    Présentation de l’agence
                  </FieldLabel>
                  <Textarea
                    id="settings-about"
                    rows={9}
                    placeholder="Présentez l’agence, son histoire, son expertise…"
                    aria-invalid={Boolean(errors.about)}
                    {...register("about")}
                  />
                  <FieldDescription>
                    Texte affiché sur la page « À propos » du site public.
                  </FieldDescription>
                  <FieldError errors={[errors.about]} />
                </Field>
              </div>
            </TabsContent>

            <TabsContent value="reseaux">
              <div className="grid gap-5 pt-4 sm:grid-cols-2">
                {SOCIAL_FIELDS.map((item) => (
                  <Field key={item.name}>
                    <FieldLabel
                      htmlFor={`settings-${item.name.replace("socials.", "")}`}
                    >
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
            </TabsContent>

            <TabsContent value="accueil">
              <div className="flex flex-col gap-6 pt-4">
                {HOME_SECTIONS.map(({ key, label }) => (
                  <div
                    key={key}
                    className="flex flex-col gap-4 border-t border-border pt-4 first:border-t-0 first:pt-0"
                  >
                    <p className="text-sm font-semibold">{label}</p>

                    <Field>
                      <FieldLabel htmlFor={`home-${key}-eyebrow`}>
                        Sur-titre
                      </FieldLabel>
                      <Input
                        id={`home-${key}-eyebrow`}
                        placeholder="Ex. Ce que nous faisons"
                        {...register(`home.${key}.eyebrow`)}
                      />
                      <FieldError
                        errors={[errors.home?.[key]?.eyebrow]}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`home-${key}-title`}>Titre</FieldLabel>
                      <Input
                        id={`home-${key}-title`}
                        placeholder="Titre de la section"
                        {...register(`home.${key}.title`)}
                      />
                      <FieldError errors={[errors.home?.[key]?.title]} />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`home-${key}-description`}>
                        Texte descriptif
                      </FieldLabel>
                      <Textarea
                        id={`home-${key}-description`}
                        rows={3}
                        placeholder="Texte affiché sous le titre de la section."
                        {...register(`home.${key}.description`)}
                      />
                      <FieldDescription>
                        Laissez vide pour masquer le texte sur le site public.
                      </FieldDescription>
                      <FieldError
                        errors={[errors.home?.[key]?.description]}
                      />
                    </Field>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tous">
              <dl className="grid gap-4 pt-4 sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground text-xs">
                    Nom de l’agence
                  </dt>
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
                  <dt className="text-muted-foreground text-xs">
                    Présentation courte
                  </dt>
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
                  <dt className="text-muted-foreground text-xs">À propos</dt>
                  <dd className="text-sm font-medium break-words">
                    {values.about || "—"}
                  </dd>
                </div>
                {HOME_SECTIONS.map(({ key, label }) => {
                  const section = values.home?.[key];
                  return (
                    <div key={key} className="flex flex-col gap-0.5">
                      <dt className="text-muted-foreground text-xs">
                        Accueil · {label}
                      </dt>
                      <dd className="text-sm font-medium break-words">
                        {section?.title || "—"}
                        {section?.description
                          ? ` — ${section.description}`
                          : ""}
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
                      <dt className="text-muted-foreground text-xs">
                        {item.label}
                      </dt>
                      <dd className="text-sm font-medium break-all">
                        {values.socials?.[key] || "—"}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button type="submit" disabled={isSubmitting}>
              <Save />
              {isSubmitting ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
