'use client';

import { fitBadge, isoDate, suggestedServings } from '@fitfridge/api-client';
import { DIET_FLAGS, DIET_LABELS, MEAL_TYPE_LABELS, type MealType } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

import { Badge, Button, Card, Empty, ErrorText, Field, Input, Loading, Macros, PageTitle, Select } from '@/components/ui';
import { api, errorText } from '@/lib/api';

export default function RecipePage() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const queryClient = useQueryClient();

  const recipe = useQuery({ queryKey: ['recipe', id], queryFn: () => api.recipe(id) });
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const user = useQuery({ queryKey: ['me'], queryFn: () => api.me() });
  const ratings = useQuery({ queryKey: ['ratings', id], queryFn: () => api.ratings(id) });

  const [servings, setServings] = useState<number | null>(null);
  const [planDate, setPlanDate] = useState(isoDate(new Date()));
  const [planMeal, setPlanMeal] = useState<MealType | ''>('');
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');

  const log = useMutation({
    mutationFn: (count: number) => api.logRecipe(id, count),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['mealLogs'] });
    },
  });
  const plan = useMutation({
    mutationFn: ({ meal, count }: { meal: MealType; count: number }) => api.addMealPlan(planDate, meal, id, count),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
  const rate = useMutation({
    mutationFn: () => api.rate(id, score, comment.trim() || null),
    onSuccess: () => {
      setComment('');
      void queryClient.invalidateQueries({ queryKey: ['ratings', id] });
      void queryClient.invalidateQueries({ queryKey: ['recipe', id] });
    },
  });
  const remove = useMutation({
    mutationFn: () => api.deleteRecipe(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      router.replace('/recipes');
    },
  });

  if (recipe.isPending) {
    return <Loading />;
  }
  if (recipe.isError) {
    return <ErrorText>{errorText(recipe.error)}</ErrorText>;
  }

  const data = recipe.data;
  // Par défaut : la portion conseillée pour l'objectif de l'utilisateur.
  const count = servings ?? suggestedServings(data, profile.data);
  const fit = fitBadge(data, profile.data);
  const canDelete = user.data && (data.authorId === user.data.id || user.data.roles.includes('ROLE_ADMIN'));

  return (
    <>
      <PageTitle
        title={data.title}
        action={
          canDelete && (
            <Button
              variant="danger"
              disabled={remove.isPending}
              onClick={() => {
                if (window.confirm('Supprimer cette recette ?')) {
                  remove.mutate();
                }
              }}
            >
              Supprimer
            </Button>
          )
        }
      />
      <div className="mb-4 flex flex-wrap gap-1">
        <Badge>{MEAL_TYPE_LABELS[data.mealType]}</Badge>
        <Badge>{data.prepMinutes} min</Badge>
        {DIET_FLAGS.filter((flag) => data[flag]).map((flag) => (
          <Badge key={flag} tone="good">
            {DIET_LABELS[flag]}
          </Badge>
        ))}
        {fit && <Badge tone={fit.level === 'good' ? 'good' : fit.level === 'ok' ? 'warn' : 'bad'}>{fit.label}</Badge>}
      </div>
      {data.description && <p className="mb-6 text-slate-600">{data.description}</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card
            title="Ingrédients"
            action={
              <div className="flex items-center gap-2 text-sm">
                <Button variant="secondary" aria-label="Diminuer les portions" onClick={() => setServings(Math.max(0.25, count - 0.25))}>
                  −
                </Button>
                <span aria-live="polite" className="min-w-24 text-center font-semibold">
                  {count} portion{count > 1 ? 's' : ''}
                </span>
                <Button variant="secondary" aria-label="Augmenter les portions" onClick={() => setServings(Math.min(20, count + 0.25))}>
                  +
                </Button>
              </div>
            }
          >
            <ul className="divide-y divide-slate-100 text-sm">
              {data.ingredients.map((line) => (
                <li key={line.id} className="flex justify-between py-2">
                  <span>{line.ingredient.name}</span>
                  <span className="font-medium">{Math.round((line.grams / data.servings) * count)} g</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <p className="mb-1 text-xs font-medium uppercase text-slate-500">Pour {count} portion{count > 1 ? 's' : ''}</p>
              <Macros
                kcal={data.kcalPerServing * count}
                protein={data.proteinPerServing * count}
                carbs={data.carbsPerServing * count}
                fat={data.fatPerServing * count}
              />
            </div>
          </Card>

          <Card title="Préparation">
            {data.steps.length === 0 ? (
              <Empty>Aucune étape renseignée.</Empty>
            ) : (
              <ol className="list-decimal space-y-2 pl-5 text-sm">
                {data.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Journal">
            <Button className="w-full" disabled={log.isPending} onClick={() => log.mutate(count)}>
              J&apos;ai mangé cette recette
            </Button>
            {log.isSuccess && (
              <p role="status" className="mt-2 text-sm text-brand-700">
                Ajouté au journal ({count} portion{count > 1 ? 's' : ''}).
              </p>
            )}
            <ErrorText>{log.isError && errorText(log.error)}</ErrorText>
          </Card>

          <Card title="Planifier">
            <div className="space-y-3">
              <Field label="Jour">
                <Input type="date" value={planDate} onChange={(event) => setPlanDate(event.target.value)} />
              </Field>
              <Field label="Repas">
                <Select value={planMeal || data.mealType} onChange={(event) => setPlanMeal(event.target.value as MealType)}>
                  {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button
                variant="secondary"
                className="w-full"
                disabled={plan.isPending || planDate === ''}
                onClick={() => plan.mutate({ meal: planMeal || data.mealType, count })}
              >
                Ajouter au planning
              </Button>
              {plan.isSuccess && (
                <p role="status" className="text-sm text-brand-700">
                  Ajouté au planning.
                </p>
              )}
              <ErrorText>{plan.isError && errorText(plan.error)}</ErrorText>
            </div>
          </Card>

          <Card title={`Avis${data.ratingCount > 0 ? ` (${data.ratingAverage.toFixed(1)}/5)` : ''}`}>
            <div className="space-y-3">
              <Field label="Ma note">
                <Select value={score} onChange={(event) => setScore(Number(event.target.value))}>
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {'★'.repeat(value)} ({value}/5)
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Commentaire (facultatif)">
                <Input value={comment} maxLength={1000} onChange={(event) => setComment(event.target.value)} />
              </Field>
              <Button variant="secondary" className="w-full" disabled={rate.isPending} onClick={() => rate.mutate()}>
                Publier ma note
              </Button>
              <ErrorText>{rate.isError && errorText(rate.error)}</ErrorText>
            </div>
            <ul className="mt-4 space-y-3">
              {ratings.data?.map((rating) => (
                <li key={rating.id} className="border-t border-slate-100 pt-3 text-sm">
                  <p className="font-medium">
                    <span aria-label={`${rating.score} sur 5`}>{'★'.repeat(rating.score)}</span> · {rating.authorName}
                  </p>
                  {rating.comment && <p className="text-slate-600">{rating.comment}</p>}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
