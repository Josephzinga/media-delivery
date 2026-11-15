import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LogoutButton } from '@/components/logout-button';
import { ServiceManager } from '@/components/services/service-manager';
import { getCurrentUser } from '@/lib/auth';
import { getCmsServices } from '@/lib/services';

export const instant = false;

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-neutral-100">
      <Suspense fallback={<ServicesSkeleton />}>
        <ServicesContent />
      </Suspense>
    </main>
  );
}

async function ServicesContent() {
  const [user, services] = await Promise.all([getCurrentUser(), getCmsServices()]);
  if (!user) redirect('/login');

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
        <ServiceManager services={services} />
      </div>
    </>
  );
}

function ServicesSkeleton() {
  return (
    <div className="min-h-screen animate-pulse bg-neutral-100">
      <div className="h-[73px] border-b border-neutral-200 bg-white" />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-9 w-52 rounded bg-neutral-200" />
        <div className="mt-3 h-5 w-96 rounded bg-neutral-100" />
        <div className="mt-10 h-80 rounded-xl border border-neutral-200 bg-white" />
      </div>
    </div>
  );
}
