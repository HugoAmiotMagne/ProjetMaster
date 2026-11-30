'use client';

import { addDays, isoDate, mondayOf } from '@fitfridge/api-client';
import { MEAL_TYPE_LABELS, type MealPlan, type MealType } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

import { Button, Card, ErrorText, Field, Input, Loading, PageTitle, Select } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const MEAL_ORDER = Object.keys(MEAL_TYPE_LABELS) as MealType[];

export default function PlanningPage() {
  const queryClient = useQueryClient();
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const from = isoDate(weekStart);
  const to = isoDate(addDays(weekStart, 6));
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  const plans = useQuery({ queryKey: ['mealPlans', from], queryFn: () => api.mealPlans(from, to) });
  const recipes = useQuery({ queryKey: ['recipes', {}], queryFn: () => api.recipes() });
  const target = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() }).data?.targetCalories;

  const [day, setDay] = useState(isoDate(new Date()));
  const [recipeId, setRecipeId] = useState('');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [servings, setServings] = useState('1');

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] });
  const add = useMutation({
    mutationFn: () => api.addMealPlan(day, mealType, Number(recipeId), Number(servings) || 1),
    onSuccess: invalidate,
  });
  const remove = useMutation({ mutationFn: (id: number) => api.deleteMealPlan(id), onSuccess: invalidate });

  const plansOf = (date: string): MealPlan[] =>
    (plans.data ?? [])
      .filter((plan) => plan.date.slice(0, 10) === date)
      .sort((a, b) => MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType));

  return (
    <>
      <PageTitle
        title="Planning des repas"
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, -7))}>
              ← Semaine précédente
            </Button>
            <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, 7))}>
              Semaine suivante →
            </Button>
          </div>
        }
      />

      <Card title="Planifier un repas" className="mb-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Jour">
            <Input type="date" value={day} onChange={(event) => setDay(event.target.value)} />
          </Field>
          <Field label="Repas">
            <Select value={mealType} onChange={(event) => setMealType(event.target.value as MealType)}>
              {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="lg:col-span-2">
            <Field label="Recette">
              <Select value={recipeId} onChange={(event) => setRecipeId(event.target.value)}>
                <option value="">Choisir…</option>
                {recipes.data?.map((recipe) => (
                  <option key={recipe.id} value={recipe.id}>
                    {recipe.title} ({Math.round(recipe.kcalPerServing)} kcal)
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Portions">
            <Input type="number" min={0.25} step={0.25} value={servings} onChange={(event) => setServings(event.target.value)} />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button disabled={add.isPending || recipeId === '' || day === ''} onClick={() => add.mutate()}>
            Ajouter au planning
          </Button>
          <Link href="/shopping" className="text-sm font-semibold text-brand-700 underline">
            Générer la liste de courses
          </Link>
        </div>
        <ErrorText>{add.isError && errorText(add.error)}</ErrorText>
      </Card>

      {plans.isPending ? (
        <Loading />
      ) : plans.isError ? (
        <ErrorText>{errorText(plans.error)}</ErrorText>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {days.map((date) => {
            const iso = isoDate(date);
            const dayPlans = plansOf(iso);
            const total = dayPlans.reduce((sum, plan) => sum + plan.recipe.kcalPerServing * plan.servings, 0);
            return (
              <Card key={iso} title={date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}>
                {dayPlans.length === 0 ? (
                  <p className="text-sm text-slate-500">Rien de prévu.</p>
                ) : (
                  <ul className="space-y-2">
                    {dayPlans.map((plan) => (
                      <li key={plan.id} className="text-sm">
                        <p className="text-xs font-semibold uppercase text-slate-500">{MEAL_TYPE_LABELS[plan.mealType]}</p>
                        <Link href={`/recipes/${plan.recipe.id}`} className="font-medium hover:underline">
                          {plan.recipe.title}
                        </Link>
                        <p className="flex items-center justify-between text-slate-600">
                          <span>
                            {plan.servings} portion(s) · {Math.round(plan.recipe.kcalPerServing * plan.servings)} kcal
                          </span>
                          <button
                            type="button"
                            className="min-h-8 px-1 text-xs text-red-700 underline"
                            onClick={() => remove.mutate(plan.id)}
                            aria-label={`Retirer ${plan.recipe.title}`}
                          >
                            Retirer
                          </button>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                {dayPlans.length > 0 && (
                  <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-600">
                    Total : <strong>{Math.round(total)} kcal</strong>
                    {target ? ` / ${target} kcal` : ''}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
