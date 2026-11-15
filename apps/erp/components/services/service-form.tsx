'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  serviceEditorSchema,
  type CmsService,
} from '@scom/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface ServiceFormProps {
  service: CmsService | null;
  onCancel: () => void;
  onSaved: () => void;
}

const offeringsSchema = z.array(z.string().min(1).max(200)).max(30);

function parseOfferings(value: string): string[] {
  return value
    .split('\n')
    .map((offering) => offering.trim())
    .filter(Boolean);
}

const serviceEditorFormSchema = serviceEditorSchema.extend({
  offerings: z.string().superRefine((value, context) => {
    const result = offeringsSchema.safeParse(parseOfferings(value));
    if (result.success) return;

    for (const issue of result.error.issues) {
      context.addIssue({
        code: 'custom',
        message: issue.message,
      });
    }
  }),
});

type ServiceEditorFormValues = z.infer<typeof serviceEditorFormSchema>;

function toLocalDateTime(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== 'object' || payload === null) {
    return 'La sauvegarde du service a échoué.';
  }

  const message = 'message' in payload ? payload.message : undefined;
  if (Array.isArray(message)) return message.join(' ');
  if (typeof message === 'string') return message;
  return 'La sauvegarde du service a échoué.';
}

export function ServiceForm({ service, onCancel, onSaved }: ServiceFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<ServiceEditorFormValues>({
    resolver: zodResolver(serviceEditorFormSchema),
    mode: 'onBlur',
    defaultValues: {
      title: service?.title ?? '',
      slug: service?.slug,
      tagline: service?.tagline ?? '',
      summary: service?.summary ?? '',
      offerings: service?.offerings.join('\n') ?? '',
      sortOrder: service?.sortOrder ?? 0,
      status: service?.status ?? 'DRAFT',
      publishAt: service?.publishAt ?? null,
      unpublishAt: service?.unpublishAt ?? null,
    },
  });
  async function onSubmit(values: ServiceEditorFormValues) {
    const endpoint = service ? `/api/cms/services/${service.id}` : '/api/cms/services';
    setSubmitError(null);

    try {
      const response = await fetch(endpoint, {
        method: service ? 'PUT' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...values,
          offerings: parseOfferings(values.offerings),
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setSubmitError(getErrorMessage(payload));
        return;
      }

      onSaved();
      router.refresh();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'La sauvegarde du service a échoué.',
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{service ? 'Modifier le service' : 'Nouveau service'}</CardTitle>
        <CardDescription>
          Les champs marqués d’un astérisque sont obligatoires. La publication devient visible
          immédiatement sur le site public.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            className="space-y-5"
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
          >
            {submitError ? (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {submitError}
              </p>
            ) : null}

            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Titre *</FormLabel>
                    <FormControl>
                      <Input placeholder="Communication institutionnelle" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="communication-institutionnelle"
                        {...field}
                        value={field.value ?? ''}
                        onChange={(event) =>
                          field.onChange(event.target.value || undefined)
                        }
                      />
                    </FormControl>
                    <FormDescription>Généré automatiquement si laissé vide.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="tagline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Accroche</FormLabel>
                  <FormControl>
                    <Input placeholder="Une phrase courte et impactante" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Résumé</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Décrivez l’offre en quelques lignes."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="offerings"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prestations</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      placeholder={'Identité visuelle\nStratégie de communication'}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Une prestation par ligne, maximum 30 entrées.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 md:grid-cols-3">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut *</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className="flex h-10 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 outline-none transition focus:border-green focus:ring-2 focus:ring-green/20"
                      >
                        <option value="DRAFT">Brouillon</option>
                        <option value="PUBLISHED">Publié</option>
                        <option value="ARCHIVED">Archivé</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sortOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ordre d’affichage *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={10_000}
                        {...field}
                        value={field.value ?? 0}
                        onChange={(event) =>
                          field.onChange(Number(event.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="publishAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Publication le</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        {...field}
                        value={toLocalDateTime(field.value)}
                        onChange={(event) =>
                          field.onChange(
                            event.target.value
                              ? new Date(event.target.value).toISOString()
                              : null,
                          )
                        }
                      />
                    </FormControl>
                    <FormDescription>Immédiate si vide et publié.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="unpublishAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dépublication le</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                      value={toLocalDateTime(field.value)}
                      onChange={(event) =>
                        field.onChange(
                          event.target.value
                            ? new Date(event.target.value).toISOString()
                            : null,
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5">
              <Button type="button" variant="outline" onClick={onCancel}>
                Annuler
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <Save />
                {form.formState.isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
