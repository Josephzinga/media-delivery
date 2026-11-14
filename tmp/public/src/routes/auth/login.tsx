"use client";

import { GalleryVerticalEnd } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { LoginSchemaType } from "@/validation/auth.schema";
import { authService } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { useUserStore } from "@/stores/user.store";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import { AuthImageSlider } from "@/components/auth-image.slider";
import { serializeUser } from "@/utils/serializers";

export const Route = createFileRoute("/auth/login")({
  component: LoginPage,
});
const authSlides = [
  {
    src: "/portrait-man-working-as-engineer.jpg",
    title: "Bienvenue à nouveau",
    description:
      "Connectez-vous pour reprendre le cours de vos projets incroyables.",
    alt: "parenting-content-creator",
  },
  {
    src: "/professional-camera-tripod.jpg",
    title: "Sécurité avant tout",
    description:
      "Vos données sont chiffrées et protégées avec la plus grande attention.",
    alt: "portrait-man-working-as-engineer",
  },
  {
    src: "/videographer-expert-adjusting-movie-clips-computer-his-home.jpg",
    title: "Collaboration simplifiée",
    description:
      "Une plateforme pensée pour booster la productivité de votre équipe.",
    alt: "videographer-expert-adjusting-movie-clips-computer-his-home",
  },
];
function LoginPage() {
  const navigate = useNavigate();
  const { user, setUser, setIsAuthenticated } = useUserStore();

  const onSubmit = async (data: LoginSchemaType) => {
    const promise = authService.login(data.identifier, data.password);
    toast.promise(promise, {
      loading: "Connexion en cours",
      error: (err) => {
        return err?.response?.data?.error?.message || "Une erreur est survenue";
      },
      success: (data) => {
        setUser(serializeUser(data.data));
        setIsAuthenticated(true);
        navigate({ to: "/app/dashboard", replace: true });
        return data?.message || "Connexion réussie";
      },
    });
  };

  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GalleryVerticalEnd className="size-4" />
            </div>
            Acme Inc.
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-[24rem]">
            <LoginForm onFormSubmit={onSubmit} className="w-full" />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:block">
        <AuthImageSlider slides={authSlides} interval={4000} />
      </div>
    </div>
  );
}
