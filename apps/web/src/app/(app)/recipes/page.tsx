'use client';

import { DIET_FLAGS, DIET_LABELS, MEAL_TYPE_LABELS, type MealType, type RecipeFilters } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

import { RecipeCard } from '@/components/RecipeCard';
import { Button, Card, Checkbox, Empty, ErrorText, Field, Input, Loading, PageTitle, Select } from '@/components/ui';
import { api, errorText } from '@/lib/api';

export default function RecipesPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<RecipeFilters>({});
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const recipes = useQuery({ queryKey: ['recipes', filters], queryFn: () => api.recipes(filters) });
  const favorites = useQuery({ queryKey: ['favorites'], queryFn: () => api.favorites() });

  const toggleFavorite = useMutation({
    mutationFn: async (recipeId: number) => {
      const existing = favorites.data?.find((favorite) => favorite.recipe.id === recipeId);
      if (existing) {
        await api.removeFavorite(existing.id);
      } else {
        await api.addFavorite(recipeId);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const update = (patch: Partial<RecipeFilters>) => setFilters((current) => ({ ...current, ...patch, page: 1 }));
  const numberOrUndefined = (value: string): number | undefined => (value === '' ? undefined : Number(value));
  const favoriteIds = new Set(favorites.data?.map((favorite) => favorite.recipe.id));
  const list = onlyFavorites ? favorites.data?.map((favorite) => favorite.recipe) : recipes.data;

  return (
    <>
      <PageTitle
        title="Recettes"
        action={
          <Link href="/recipes/new" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Nouvelle recette
          </Link>
        }
      />

      <Card className="mb-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Recherche">
            <Input type="search" placeholder="Poulet, porridge…" onChange={(event) => update({ title: event.target.value })} />
          </Field>
          <Field label="Type de repas">
            <Select onChange={(event) => update({ mealType: (event.target.value || undefined) as MealType | undefined })}>
              <option value="">Tous</option>
              {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Temps maximum (min)">
            <Input type="number" min={0} onChange={(event) => update({ maxMinutes: numberOrUndefined(event.target.value) })} />
          </Field>
          <Field label="Calories maximum">
            <Input type="number" min={0} onChange={(event) => update({ maxKcal: numberOrUndefined(event.target.value) })} />
          </Field>
          <Field label="Protéines minimum (g)">
            <Input type="number" min={0} onChange={(event) => update({ minProtein: numberOrUndefined(event.target.value) })} />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5">
          {DIET_FLAGS.map((flag) => (
            <Checkbox key={flag} label={DIET_LABELS[flag]} checked={filters[flag] ?? false} onChange={(event) => update({ [flag]: event.target.checked })} />
          ))}
          <Checkbox label="Mes favoris" checked={onlyFavorites} onChange={(event) => setOnlyFavorites(event.target.checked)} />
        </div>
      </Card>

      <ErrorText>{recipes.isError && errorText(recipes.error)}</ErrorText>
      {recipes.isPending ? (
        <Loading />
      ) : !list || list.length === 0 ? (
        <Empty>Aucune recette ne correspond à ces critères.</Empty>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                profile={profile.data}
                footer={
                  <Button variant="ghost" aria-pressed={favoriteIds.has(recipe.id)} onClick={() => toggleFavorite.mutate(recipe.id)}>
                    {favoriteIds.has(recipe.id) ? '★ Retirer des favoris' : '☆ Ajouter aux favoris'}
                  </Button>
                }
              />
            ))}
          </div>
          {!onlyFavorites && (
            <div className="mt-6 flex justify-center gap-3">
              <Button
                variant="secondary"
                disabled={(filters.page ?? 1) <= 1}
                onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) - 1 }))}
              >
                Précédent
              </Button>
              <Button
                variant="secondary"
                disabled={(recipes.data?.length ?? 0) < 30}
                onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))}
              >
                Suivant
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
