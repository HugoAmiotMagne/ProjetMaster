'use client';

import { DIET_FLAGS, DIET_LABELS, MEAL_TYPE_LABELS } from '@fitfridge/shared-types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';

import { IngredientPicker } from '@/components/IngredientPicker';
import { Button, Card, Checkbox, ErrorText, Field, Input, Macros, PageTitle, Select } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const schema = z.object({
  title: z.string().trim().min(3, 'Au moins 3 caractères.').max(160),
  description: z.string().max(2000),
  steps: z.string(),
  prepMinutes: z.number('Durée requise.').int().min(0).max(1440),
  servings: z.number('Nombre de portions requis.').int().min(1, 'Au moins 1 portion.').max(50),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout']),
  isPublic: z.boolean(),
  vegetarian: z.boolean(),
  vegan: z.boolean(),
  glutenFree: z.boolean(),
  lactoseFree: z.boolean(),
  ingredients: z
    .array(
      z.object({
        ingredientId: z.number(),
        name: z.string(),
        kcalPer100g: z.number(),
        proteinPer100g: z.number(),
        carbsPer100g: z.number(),
        fatPer100g: z.number(),
        grams: z.number('Quantité requise.').positive('Quantité supérieure à 0.'),
      }),
    )
    .min(1, 'Ajoutez au moins un ingrédient.'),
});
type FormValues = z.infer<typeof schema>;

export default function NewRecipePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, control, handleSubmit, watch, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      steps: '',
      prepMinutes: 20,
      servings: 2,
      mealType: 'lunch',
      isPublic: true,
      vegetarian: false,
      vegan: false,
      glutenFree: false,
      lactoseFree: false,
      ingredients: [],
    },
  });
  const lines = useFieldArray({ control, name: 'ingredients' });

  const create = useMutation({
    mutationFn: ({ steps, ingredients, ...values }: FormValues) =>
      api.createRecipe({
        ...values,
        steps: steps
          .split('\n')
          .map((step) => step.trim())
          .filter(Boolean),
        ingredients: ingredients.map(({ ingredientId, grams }) => ({ ingredientId, grams })),
      }),
    onSuccess: (recipe) => {
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      router.replace(`/recipes/${recipe.id}`);
    },
  });

  // Aperçu en direct : le calcul de référence est refait côté serveur à l'enregistrement.
  const watched = watch(['ingredients', 'servings']);
  const servings = Number.isFinite(watched[1]) && watched[1] > 0 ? watched[1] : 1;
  const preview = watched[0].reduce(
    (total, line) => {
      const ratio = (Number.isFinite(line.grams) ? line.grams : 0) / 100 / servings;
      return {
        kcal: total.kcal + line.kcalPer100g * ratio,
        protein: total.protein + line.proteinPer100g * ratio,
        carbs: total.carbs + line.carbsPer100g * ratio,
        fat: total.fat + line.fatPer100g * ratio,
      };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const errors = formState.errors;

  return (
    <>
      <PageTitle title="Nouvelle recette" />
      <form onSubmit={handleSubmit((values) => create.mutate(values))} className="grid gap-6 lg:grid-cols-2" noValidate>
        <Card title="Description">
          <div className="space-y-4">
            <Field label="Titre" error={errors.title?.message}>
              <Input {...register('title')} />
            </Field>
            <Field label="Description">
              <Input {...register('description')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Type de repas">
                <Select {...register('mealType')}>
                  {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Durée (min)" error={errors.prepMinutes?.message}>
                <Input type="number" min={0} {...register('prepMinutes', { valueAsNumber: true })} />
              </Field>
              <Field label="Portions" error={errors.servings?.message}>
                <Input type="number" min={1} {...register('servings', { valueAsNumber: true })} />
              </Field>
            </div>
            <Field label="Étapes" hint="Une étape par ligne.">
              <textarea
                rows={6}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                {...register('steps')}
              />
            </Field>
            <div className="grid gap-x-4 sm:grid-cols-2">
              {DIET_FLAGS.map((flag) => (
                <Checkbox key={flag} label={DIET_LABELS[flag]} {...register(flag)} />
              ))}
              <Checkbox label="Visible par tous les utilisateurs" {...register('isPublic')} />
            </div>
          </div>
        </Card>

        <Card title="Ingrédients">
          <IngredientPicker
            label="Ajouter un ingrédient"
            onPick={(ingredient) =>
              lines.append({
                ingredientId: ingredient.id,
                name: ingredient.name,
                kcalPer100g: ingredient.kcalPer100g,
                proteinPer100g: ingredient.proteinPer100g,
                carbsPer100g: ingredient.carbsPer100g,
                fatPer100g: ingredient.fatPer100g,
                grams: 100,
              })
            }
          />
          <ul className="mt-4 space-y-2">
            {lines.fields.map((field, index) => (
              <li key={field.id} className="flex items-end gap-2">
                <div className="flex-1">
                  <Field label={field.name} error={errors.ingredients?.[index]?.grams?.message}>
                    <Input type="number" min={1} aria-label={`Grammes de ${field.name}`} {...register(`ingredients.${index}.grams`, { valueAsNumber: true })} />
                  </Field>
                </div>
                <span className="pb-2.5 text-sm text-slate-500">g</span>
                <Button variant="ghost" onClick={() => lines.remove(index)} aria-label={`Retirer ${field.name}`}>
                  Retirer
                </Button>
              </li>
            ))}
          </ul>
          <ErrorText>{errors.ingredients?.message ?? errors.ingredients?.root?.message}</ErrorText>

          <div className="mt-4 rounded-lg bg-slate-50 p-3">
            <p className="mb-1 text-xs font-medium uppercase text-slate-500">Par portion (aperçu)</p>
            <Macros {...preview} />
          </div>

          <div className="mt-4 space-y-3">
            <ErrorText>{create.isError && errorText(create.error)}</ErrorText>
            <Button type="submit" className="w-full" disabled={create.isPending}>
              {create.isPending ? 'Enregistrement…' : 'Enregistrer la recette'}
            </Button>
          </div>
        </Card>
      </form>
    </>
  );
}
