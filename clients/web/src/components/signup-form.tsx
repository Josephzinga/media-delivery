import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterSchemaType } from "@/validation/auth.schema";
import { Link } from "@tanstack/react-router";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export function SignupForm({
  className,
  onFormSubmit,
  ...props
}: React.ComponentProps<"form"> & {
  onFormSubmit: (data: RegisterSchemaType) => void;
}) {
  const {
    handleSubmit,
    register,
    control,
    formState: { isSubmitting, errors },
  } = useForm({ resolver: zodResolver(registerSchema), mode: "onBlur" });
  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className={cn("flex flex-col gap-6", className)}
    >
      <FieldGroup className="w-full">
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Crée votre compte</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Fill in the form below to create your account
          </p>
        </div>
        <FieldGroup className="grid gap-2 sm:grid-cols-2">
          <Field className="">
            <FieldLabel htmlFor="name">Nom complet</FieldLabel>
            <Input
              {...register("fullName")}
              id="name"
              type="text"
              placeholder="John Doe"
              required
              className="bg-background"
            />
            <FieldError errors={[{ message: errors.fullName?.message }]} />
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              {...register("email")}
              id="email"
              type="email"
              placeholder="m@example.com"
              className="bg-background"
            />
            <FieldError errors={[{ message: errors.email?.message }]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="phone">Numéro de téléphone</FieldLabel>
            <Input
              id="phone"
              type="number"
              placeholder="+223 XXXXXXXX"
              className="bg-background"
              {...register("phoneNumber")}
            />
            <FieldError errors={[{ message: errors.phoneNumber?.message }]} />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
            <Input
              {...register("password")}
              id="password"
              type="password"
              required
              className="bg-background"
            />
            <FieldDescription>
              Le mot de passe dois avoir au moins 8 càractères.
            </FieldDescription>
            <FieldError errors={[{ message: errors.password?.message }]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="confirm-password">
              Confirmer le mot de passe
            </FieldLabel>
            <Input
              id="confirm-password"
              type="password"
              required
              className="bg-background"
              {...register("confirm")}
            />
            <FieldError errors={[{ message: errors.confirm?.message }]} />
          </Field>
          <Field>
            <FieldLabel htmlFor="role">Rôle</FieldLabel>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="w-full max-w-48">
                    <SelectValue placeholder="Sélectionner un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Rôle</SelectLabel>
                      <SelectItem value="client">Personnel</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </FieldGroup>
        <Field>
          <Button type="submit">Crée le compte</Button>
        </Field>
        <Field>
          <FieldDescription className="text-center">
            Déjà un compte?{" "}
            <Link to="/auth/login" className="underline underline-offset-4">
              Connecter vous
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
