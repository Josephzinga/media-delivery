import z from "zod";

export const ROLES = ["ADMIN", "MANAGER", "PROJECT_LEAD", "EMPLOYEE"] as const;
export const UserRole = z.enum(ROLES);

export const RegisterSchema = z
  .object({
    name: z
      .string()
      .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères.")
      .max(20, "Le nom d'utilisateur ne peut pas dépasser 20 caractères."),

    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule.")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre.")
      .regex(
        /[^a-zA-Z0-9]/,
        "Le mot de passe doit contenir au moins un caractère spécial.",
      ),

    email: z

      .email({
        pattern: z.regexes.email,
        message: "Veuillez entrer un email valide.",
      })
      .optional()
      .or(z.literal("")),

    phone: z
      .string()
      .trim()
      .regex(
        /^\+?[0-9]{8,15}$/,

        "Numéro invalide (format international recommandé, ex: +223...)",
      )
      .optional()
      .or(z.literal("")),

    role: UserRole,

    confirm: z.string("La confirmation du mot de passe est requis."),
  })
  .superRefine((data, ctx) => {
    // Vérifie la correspondance des mots de passe
    if (data.password !== data.confirm) {
      ctx.addIssue({
        path: ["confirm"],
        code: "invalid_value",
        message: "Les mots de passe ne correspondent pas.",
        values: [data.password, data.confirm],
      });
    }

    // Vérifie qu'au moins un moyen de contact est fourni
    const hasEmail = data.email && data.email.trim() !== "";
    const hasPhone = data.phone && data.phone.trim() !== "";

    if (!hasEmail && !hasPhone) {
      ctx.addIssue({
        code: "invalid_value",
        path: ["email"],
        message: "Veuillez fournir un email ou un numéro de téléphone.",
        values: [data.email, data.phone],
      });
      ctx.addIssue({
        code: "invalid_value",
        path: ["phone"],
        message: "Veuillez fournir un email ou un numéro de téléphone.",
        values: [data.email, data.phone],
      });
    }
  });

export const LoginSchema = z.object({
  identifier: z.string(),
  password: RegisterSchema.shape.password,
});

export type LoginSchema = z.infer<typeof LoginSchema>;
export type UserRole = z.infer<typeof UserRole>;

export type RegisterSchema = z.infer<typeof RegisterSchema>;
