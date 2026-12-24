"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { CircleAlertIcon, Save } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { api } from "@/lib/axios";
import { toSettingsPayload } from "@/lib/settings";
import { SettingsAccueilTab } from "./settings-accueil-tab";
import { SettingsAboutTab } from "./settings-about-tab";
import { SettingsContactTab } from "./settings-contact-tab";
import { SettingsEntrepriseTab } from "./settings-entreprise-tab";
import { SettingsReseauxTab } from "./settings-reseaux-tab";
import { SettingsToutTab } from "./settings-tout-tab";
import {
  getErrorMessage,
  type HomeKey,
  type SettingsFormValues,
} from "./settings-types";

interface SettingsFormProps {
  settings: PublicSettings;
  onSaved: () => void;
}

export function SettingsForm({ settings, onSaved }: SettingsFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const homeDefaults = (key: HomeKey) => ({
    eyebrow: settings.home?.[key]?.eyebrow ?? "",
    title: settings.home?.[key]?.title ?? "",
    description: settings.home?.[key]?.description ?? "",
  });

  const methods = useForm<SettingsFormValues>({
    resolver: zodResolver(publicSettingsSchema),
    mode: "onBlur",
    defaultValues: {
      logo: settings.logo ?? null,
      agencyName: settings.agencyName ?? "",
      slogan: settings.slogan ?? "",
      shortPresentation: settings.shortPresentation ?? "",
      about: settings.about ?? null,
      whyUs: settings.whyUs ?? [],
      aboutDetails: {
        values:
          settings?.aboutDetails?.values?.map((item) => ({
            title: item.title ?? "",
            description: item.description ?? "",
          })) ?? [],
        team:
          settings?.aboutDetails?.team?.map((item) => ({
            photo: item.photo ?? null,
            description: item.description ?? "",
          })) ?? [],
        keyFigures:
          settings.aboutDetails?.keyFigures?.map((item) => ({
            value: item.value ?? "",
            label: item.label ?? "",
          })) ?? [],
      },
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
      city: settings.city ?? "",
      openingHours: settings.openingHours ?? "",
      ninea: settings.ninea ?? "",
      socials: {
        facebook: settings.socials?.facebook ?? "",
        instagram: settings.socials?.instagram ?? "",
        tiktok: settings.socials?.tiktok ?? "",
        x: settings.socials?.x ?? "",
        youtube: settings.socials?.youtube ?? "",
      },
    },
  });

  const { formState } = methods;

  async function onSubmit(values: SettingsFormValues) {
    setSubmitError(null);

    try {
      await toast.promise(api.put("/cms/settings", toSettingsPayload(values)), {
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
    <FormProvider {...methods}>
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
            onSubmit={methods.handleSubmit(onSubmit)}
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
                <SettingsEntrepriseTab isSubmitting={formState.isSubmitting} />
              </TabsContent>
              <TabsContent value="contact">
                <SettingsContactTab />
              </TabsContent>
              <TabsContent value="apropos">
                <SettingsAboutTab isSubmitting={formState.isSubmitting} />
              </TabsContent>
              <TabsContent value="reseaux">
                <SettingsReseauxTab />
              </TabsContent>
              <TabsContent value="accueil">
                <SettingsAccueilTab />
              </TabsContent>
              <TabsContent value="tous">
                <SettingsToutTab />
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-3 border-t border-border pt-5">
              <Button type="submit" disabled={formState.isSubmitting}>
                <Save />
                {formState.isSubmitting ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </FormProvider>
  );
}
