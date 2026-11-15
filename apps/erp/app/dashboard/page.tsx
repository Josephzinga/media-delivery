import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LogoutButton } from '@/components/logout-button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';

export const instant = false;

const ROLE_LABELS = {
  ADMIN: 'Administrateur',
  MANAGER: 'Manager',
  PROJECT_LEAD: 'Chef de projet',
  EMPLOYEE: 'Collaborateur',
} as const;

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-neutral-100">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <>
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green font-black text-white">
              S
            </div>
            <div>
              <p className="font-semibold leading-tight">SCOM ERP</p>
              <p className="text-xs text-neutral-500">Gestion du contenu</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-green">Tableau de bord</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Bonjour, {user.name}</h1>
            <p className="mt-2 text-neutral-600">Votre session Google est active et sécurisée.</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3 pr-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green/10 font-bold text-green">
              {initials || 'SC'}
            </div>
            <div>
              <p className="text-sm font-medium">{user.email}</p>
              <p className="text-xs text-neutral-500">{ROLE_LABELS[user.role]}</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <Link
            href="/dashboard/services"
            className="inline-flex h-10 items-center rounded-md bg-green px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-dark"
          >
            Gérer les services
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {['Services', 'Réalisations', 'Actualités', 'Appels d’offres', 'Pages', 'Médias'].map((module) => (
            <Card key={module}>
              <CardHeader>
                <CardTitle>{module}</CardTitle>
                <CardDescription>La gestion de ce contenu sera ajoutée dans la tranche CMS.</CardDescription>
              </CardHeader>
              <CardContent>
                <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">
                  Bientôt disponible
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen animate-pulse bg-neutral-100">
      <div className="h-[73px] border-b border-neutral-200 bg-white" />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-9 w-72 rounded bg-neutral-200" />
        <div className="mt-3 h-5 w-96 rounded bg-neutral-100" />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-40 rounded-xl border border-neutral-200 bg-white" />
          ))}
        </div>
      </div>
    </div>
  );
}
