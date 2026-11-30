'use client';

import { addDays, daysUntil, isoDate } from '@fitfridge/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';

import { Badge, Button, Card, Empty, ErrorText, Loading, Macros, PageTitle, ProgressBar } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const DAY_NAMES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const today = new Date();
  const todayIso = isoDate(today);
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const dashboard = useQuery({ queryKey: ['dashboard', todayIso], queryFn: () => api.dashboard(todayIso) });
  const logs = useQuery({
    queryKey: ['mealLogs', todayIso],
    queryFn: () => api.mealLogs(dayStart.toISOString(), addDays(dayStart, 1).toISOString()),
  });
  const removeLog = useMutation({
    mutationFn: (id: number) => api.deleteMealLog(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['mealLogs'] });
    },
  });

  if (dashboard.isPending) {
    return <Loading />;
  }
  if (dashboard.isError) {
    return <ErrorText>{errorText(dashboard.error)}</ErrorText>;
  }
  const { target, day, week, expiringSoon } = dashboard.data;
  const weekMax = Math.max(target?.kcal ?? 0, ...week.map((d) => d.kcal), 1);

  return (
    <>
      <PageTitle title="Tableau de bord" />
      {!target && (
        <Card className="mb-6 border-l-4 border-brand-500">
          <p className="text-sm">
            Renseignez votre profil sportif pour obtenir vos objectifs de calories et de macros.{' '}
            <Link href="/profile" className="font-semibold text-brand-700 underline">
              Compléter mon profil
            </Link>
          </p>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Aujourd'hui">
          <div className="space-y-4">
            <ProgressBar label="Calories" value={day.kcal} target={target?.kcal ?? null} unit="kcal" />
            <ProgressBar label="Protéines" value={day.proteinG} target={target?.proteinG ?? null} unit="g" />
            <ProgressBar label="Glucides" value={day.carbsG} target={target?.carbsG ?? null} unit="g" />
            <ProgressBar label="Lipides" value={day.fatG} target={target?.fatG ?? null} unit="g" />
          </div>
        </Card>

        <Card title="Cette semaine (kcal)">
          <div className="flex h-40 items-end gap-2" role="img" aria-label="Calories par jour de la semaine">
            {week.map((entry, index) => (
              <div key={entry.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs text-slate-500">{entry.kcal > 0 ? Math.round(entry.kcal) : ''}</span>
                <div
                  className={`w-full rounded-t ${entry.date === todayIso ? 'bg-brand-600' : 'bg-brand-500/50'}`}
                  style={{ height: `${(entry.kcal / weekMax) * 80}%`, minHeight: 2 }}
                />
                <span className="text-xs font-medium text-slate-600">{DAY_NAMES[index]}</span>
              </div>
            ))}
          </div>
          {target && <p className="mt-3 text-xs text-slate-500">Objectif : {target.kcal} kcal par jour.</p>}
        </Card>

        <Card
          title="Journal du jour"
          action={
            <Link href="/recipes" className="text-sm font-semibold text-brand-700 underline">
              Ajouter un repas
            </Link>
          }
        >
          {logs.isPending ? (
            <Loading />
          ) : !logs.data || logs.data.length === 0 ? (
            <Empty>Aucun repas enregistré aujourd&apos;hui.</Empty>
          ) : (
            <ul className="divide-y divide-slate-100">
              {logs.data.map((log) => (
                <li key={log.id} className="flex items-center justify-between gap-3 py-2">
                  <div>
                    <p className="text-sm font-medium">
                      {log.label}
                      {log.servings !== 1 && <span className="text-slate-500"> × {log.servings}</span>}
                    </p>
                    <Macros kcal={log.kcal} protein={log.proteinG} carbs={log.carbsG} fat={log.fatG} />
                  </div>
                  <Button variant="ghost" onClick={() => removeLog.mutate(log.id)} aria-label={`Supprimer ${log.label}`}>
                    Supprimer
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="À consommer rapidement"
          action={
            <Link href="/fridge" className="text-sm font-semibold text-brand-700 underline">
              Voir le frigo
            </Link>
          }
        >
          {expiringSoon.length === 0 ? (
            <Empty>Rien n&apos;arrive à péremption dans les 3 jours.</Empty>
          ) : (
            <ul className="space-y-2">
              {expiringSoon.map((item) => {
                const days = daysUntil(item.expiresAt) ?? 0;
                return (
                  <li key={item.id} className="flex items-center justify-between text-sm">
                    <span>{item.label}</span>
                    <Badge tone={days < 0 ? 'bad' : 'warn'}>
                      {days < 0 ? 'Périmé' : days === 0 ? "Aujourd'hui" : `Dans ${days} j`}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
