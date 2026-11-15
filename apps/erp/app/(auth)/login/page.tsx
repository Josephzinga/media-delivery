import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GoogleMark } from "@/components/google-mark";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { FieldDescription } from "@/components/ui/field";
import { LoginForm } from "@/components/login-form";
import { GalleryVerticalEnd } from "lucide-react";
import Image from "next/image";

export const instant = false;

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <Suspense fallback={<LoginCardSkeleton />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}

async function LoginContent() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <a href="#" className="flex items-center gap-2 self-center font-medium">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Image src="/gemini-svg.svg" alt="logo" height={50} width={50} />
        </div>
        SCOM
      </a>
      <LoginForm />
    </div>
  );
}

function LoginCardSkeleton() {
  return (
    <Card className="w-full max-w-md animate-pulse border-neutral-200 shadow-lg">
      <CardHeader className="space-y-3">
        <div className="mx-auto h-14 w-14 rounded-xl bg-neutral-200" />
        <div className="mx-auto h-7 w-48 rounded bg-neutral-200" />
        <div className="mx-auto h-4 w-64 rounded bg-neutral-100" />
      </CardHeader>
      <CardContent>
        <div className="h-12 w-full rounded-md bg-neutral-100" />
      </CardContent>
    </Card>
  );
}
