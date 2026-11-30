'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { api } from '@/lib/api';

const LINKS = [
  ['/dashboard', 'Tableau de bord'],
  ['/fridge', 'Frigo'],
  ['/recipes', 'Recettes'],
  ['/planning', 'Planning'],
  ['/shopping', 'Courses'],
  ['/profile', 'Profil'],
] as const;

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);

  // Garde d'accès côté client : sans session, retour à la connexion.
  useEffect(() => {
    let active = true;
    void api.hasSession().then((hasSession) => {
      if (!active) {
        return;
      }
      if (hasSession) {
        setReady(true);
      } else {
        router.replace('/login');
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    await api.logout();
    queryClient.clear();
    router.replace('/login');
  }

  if (!ready) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/dashboard" className="text-lg font-bold text-brand-500">
            FitFridge
          </Link>
          <nav aria-label="Navigation principale" className="flex flex-1 flex-wrap gap-1">
            {LINKS.map(([href, label]) => {
              const current = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${current ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <button type="button" onClick={logout} className="rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Déconnexion
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-slate-500">
        Les calculs nutritionnels sont indicatifs et ne remplacent pas un avis médical.
      </footer>
    </div>
  );
}
