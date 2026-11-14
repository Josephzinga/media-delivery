import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string(),
  password: z.string().min(6),
});

export const registerSchema = z
  .object({
    fullName: z.string(),
    email: z.email(),
    phoneNumber: z.string().optional(),
    password: z
      .string()
      .min(6, "le mot de passe dois contenir au moins 6 caractères"),
    confirm: z.string(),
    role: z.enum(["staff", "admin", "client"]).default("client"),
  })
  .superRefine((data, ctx) => {
    if (data.password != data.confirm) {
      return ctx.addIssue({
        path: ["password"],
        code: "custom",
      });
    }
  });

export type RegisterSchemaType = z.infer<typeof registerSchema>;

export type LoginSchemaType = z.infer<typeof loginSchema>;
