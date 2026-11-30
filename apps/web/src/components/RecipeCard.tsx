import { fitBadge } from '@fitfridge/api-client';
import { MEAL_TYPE_LABELS, type RecipeSummary, type SportProfile } from '@fitfridge/shared-types';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Badge, Macros } from './ui';

const FIT_TONES = { good: 'good', ok: 'warn', poor: 'bad' } as const;

export function RecipeCard({
  recipe,
  profile,
  footer,
}: {
  recipe: RecipeSummary;
  profile: SportProfile | null | undefined;
  footer?: ReactNode;
}) {
  const fit = fitBadge(recipe, profile);
  return (
    <article className="flex flex-col rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="mb-2 flex flex-wrap gap-1">
        <Badge>{MEAL_TYPE_LABELS[recipe.mealType]}</Badge>
        <Badge>{recipe.prepMinutes} min</Badge>
        {fit && <Badge tone={FIT_TONES[fit.level]}>{fit.label}</Badge>}
      </div>
      <h3 className="font-semibold">
        <Link href={`/recipes/${recipe.id}`} className="hover:underline">
          {recipe.title}
        </Link>
      </h3>
      <div className="mt-1">
        <Macros kcal={recipe.kcalPerServing} protein={recipe.proteinPerServing} carbs={recipe.carbsPerServing} fat={recipe.fatPerServing} />
      </div>
      {recipe.ratingCount > 0 && (
        <p className="mt-1 text-xs text-slate-500">
          Note : {recipe.ratingAverage.toFixed(1)}/5 ({recipe.ratingCount} avis)
        </p>
      )}
      {footer && <div className="mt-auto pt-3">{footer}</div>}
    </article>
  );
}
