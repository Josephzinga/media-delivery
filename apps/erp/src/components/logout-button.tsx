"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/src/components/ui/button";

export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function logout() {
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });

        if (!response.ok) {
          throw new Error("La déconnexion a échoué.");
        }

        router.replace("/login");
        router.refresh();
      } catch (logoutError) {
        setError(
          logoutError instanceof Error
            ? logoutError.message
            : "La déconnexion a échoué.",
        );
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={logout}
        disabled={isPending}
      >
        <LogOut />
        {isPending ? "Déconnexion…" : "Se déconnecter"}
      </Button>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
