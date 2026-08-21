"use client";
import { useAuth } from "@/components/auth/AuthContext";
import { SignupForm } from "@/components/signup-form";
import { RegisterSchemaType } from "@/validation/auth.schema";
import { GalleryVerticalEndIcon } from "lucide-react";
import { Image } from "@unpic/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { authService } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { AuthImageSlider } from "@/components/auth-image.slider";

export const Route = createFileRoute("/auth/register")({
  component: SignupPage,
});

const authSlides = [
  {
    src: "/professional-camera-tripod.jpg",
    title: "Bienvenue à nouveau",
    description:
      "Connectez-vous pour reprendre le cours de vos projets incroyables.",
    alt: "professional-camera-tripod",
  },
  {
    src: "/parenting-content-creator.jpg",
    title: "Sécurité avant tout",
    description:
      "Vos données sont chiffrées et protégées avec la plus grande attention.",
    alt: "parenting-content-creator",
  },
  {
    src: "/parenting-content-creator.jpg",
    title: "Collaboration simplifiée",
    description:
      "Une plateforme pensée pour booster la productivité de votre équipe.",
    alt: "",
  },
];

function SignupPage() {
  const onSubmit = async (data: RegisterSchemaType) => {
    const promise = authService.register(
      data.email,
      data.password,
      data.fullName,
      data.phoneNumber ?? null,
      data.role,
    );
    toast.promise(promise, {
      loading: "Création en cours...",
      success: (data) =>
        data?.message || "Compte crée avec succès veuillez vous connecter.",
      error(error) {
        return error?.message || "Erreur lors de la création du compte.";
      },
    });
  };
  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link to="." className="flex items-center gap-2 font-medium">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GalleryVerticalEndIcon className="size-4" />
            </div>
            Acme Inc.
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            <SignupForm onFormSubmit={onSubmit} />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:block">
        <AuthImageSlider slides={authSlides} interval={4000} />
      </div>
    </div>
  );
}
