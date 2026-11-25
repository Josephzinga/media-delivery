import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65_535).default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL est requis.'),
  REDIS_URL: z
    .url('REDIS_URL doit être une URL valide.')
    .refine((value) => value.startsWith('redis://') || value.startsWith('rediss://'), {
      message: 'REDIS_URL doit utiliser le protocole redis:// ou rediss://.',
    }),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET doit contenir au moins 32 caractères.'),
  SESSION_TTL_MS: z.coerce.number().int().positive().default(43_200_000),
  GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID est requis.'),
  GOOGLE_CLIENT_SECRET: z.string().min(1, 'GOOGLE_CLIENT_SECRET est requis.'),
  GOOGLE_CALLBACK_URL: z.url('GOOGLE_CALLBACK_URL doit être une URL valide.'),
  ERP_URL: z.url('ERP_URL doit être une URL valide.'),
  MEDIA_PUBLIC_URL: z.string().trim().min(1).default('/media'),
  MINIO_BUCKET: z.string().trim().min(1).default('media-bucket'),
  PUBLIC_REVALIDATE_URL: z
    .url('PUBLIC_REVALIDATE_URL doit être une URL valide.')
    .default('http://localhost:3000/api/revalidate'),
  REVALIDATE_SECRET: z.string().min(1).optional(),
  ALLOWED_ORIGINS: z.string().optional(),
  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
});

export type Environment = z.infer<typeof environmentSchema>;

/** Valide la configuration avant le démarrage de l'API. */
export function validateEnvironment(config: Record<string, unknown>): Environment {
  const result = environmentSchema.safeParse(config);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Configuration API invalide :\n${details}`);
  }

  return result.data;
}
