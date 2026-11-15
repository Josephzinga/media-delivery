'use client';

import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { CmsService } from '@scom/shared';
import { ServiceForm } from '@/components/services/service-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ServiceManagerProps {
  services: CmsService[];
}

const STATUS_LABELS = {
  DRAFT: 'Brouillon',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé',
} as const;

const STATUS_STYLES = {
  DRAFT: 'bg-neutral-100 text-neutral-700',
  PUBLISHED: 'bg-green/10 text-green',
  ARCHIVED: 'bg-amber-100 text-amber-800',
} as const;

export function ServiceManager({ services }: ServiceManagerProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(services.length === 0);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const editingService = services.find((service) => service.id === editingId) ?? null;

  function closeForm() {
    setEditingId(null);
    setIsCreating(false);
  }

  async function deleteService(service: CmsService) {
    if (!window.confirm(`Supprimer « ${service.title} » ?`)) return;

    setDeleteError(null);
    setIsDeleting(service.id);

    try {
      const response = await fetch(`/api/cms/services/${service.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message =
          typeof payload === 'object' && payload !== null && 'message' in payload
            ? payload.message
            : null;
        throw new Error(
          Array.isArray(message)
            ? message.join(' ')
            : typeof message === 'string'
              ? message
              : 'La suppression a échoué.',
        );
      }

      if (editingId === service.id) closeForm();
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : 'La suppression a échoué.',
      );
    } finally {
      setIsDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green">CMS</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Services</h1>
          <p className="mt-2 text-neutral-600">
            Gérez les domaines d’expertise publiés sur le site public.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditingId(null);
            setIsCreating(true);
          }}
        >
          <Plus />
          Nouveau service
        </Button>
      </div>

      {deleteError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {deleteError}
        </p>
      ) : null}

      {isCreating || editingService ? (
        <ServiceForm
          key={editingService?.id ?? 'new'}
          service={editingService}
          onCancel={closeForm}
          onSaved={closeForm}
        />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Services enregistrés</CardTitle>
          <CardDescription>
            {services.length} service{services.length > 1 ? 's' : ''} au total.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {services.length === 0 ? (
            <div className="rounded-md border border-dashed border-neutral-300 px-4 py-10 text-center">
              <p className="font-medium">Aucun service pour le moment.</p>
              <p className="mt-1 text-sm text-neutral-500">
                Créez le premier domaine d’expertise.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500">
                    <th className="px-3 py-3 font-medium">Service</th>
                    <th className="px-3 py-3 font-medium">Slug</th>
                    <th className="px-3 py-3 font-medium">Statut</th>
                    <th className="px-3 py-3 font-medium">Ordre</th>
                    <th className="px-3 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id} className="border-b border-neutral-100 last:border-0">
                      <td className="px-3 py-4 font-medium text-neutral-900">
                        {service.title}
                        {service.tagline ? (
                          <span className="mt-1 block text-xs font-normal text-neutral-500">
                            {service.tagline}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-4 font-mono text-xs text-neutral-600">
                        {service.slug}
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[service.status]}`}
                        >
                          {STATUS_LABELS[service.status]}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-neutral-600">{service.sortOrder}</td>
                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Modifier ${service.title}`}
                            onClick={() => {
                              setIsCreating(false);
                              setEditingId(service.id);
                            }}
                          >
                            <Edit3 />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Supprimer ${service.title}`}
                            disabled={isDeleting === service.id}
                            onClick={() => deleteService(service)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
