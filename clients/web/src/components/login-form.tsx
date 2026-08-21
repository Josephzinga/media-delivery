import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { LoginSchemaType, loginSchema } from "@/validation/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";

export function LoginForm({
  className,
  onFormSubmit,
  ...props
}: React.ComponentProps<"form"> & {
  onFormSubmit: (data: LoginSchemaType) => void;
}) {
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
  } = useForm<LoginSchemaType>({ resolver: zodResolver(loginSchema) });
  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Connecter vous à votre compte</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Entrez votre email ou numéro pour vous connecter à votre compte.
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email">Email ou numéro de téléphone</FieldLabel>
          <Input
            {...register("identifier")}
            id="email"
            type="email"
            placeholder="m@example.com"
            required
          />
          <FieldError errors={[{ message: errors.identifier?.message }]} />
        </Field>
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Mot de passe oublié?
            </a>
          </div>
          <Input
            {...register("password")}
            id="password"
            type="password"
            required
          />
          <FieldError errors={[{ message: errors.password?.message }]} />
        </Field>
        <Field>
          <Button type="submit">Connexion</Button>
        </Field>
        <Field>
          <FieldDescription className="text-center">
            Pas de compte?{" "}
            <Link to="/auth/register" className="underline underline-offset-4">
              Crée un compte
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
