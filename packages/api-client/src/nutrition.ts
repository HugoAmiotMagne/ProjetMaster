import type { MealType, RecipeSummary, SportProfile } from '@fitfridge/shared-types';

export type FitLevel = 'good' | 'ok' | 'poor';

export interface FitBadge {
  level: FitLevel;
  label: string;
}

// Part approximative des calories journalières apportée par chaque type de repas.
const MEAL_SHARE: Record<MealType, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.3,
  snack: 0.1,
  pre_workout: 0.15,
  post_workout: 0.2,
};

/**
 * Badge d'adéquation d'une recette à l'objectif de l'utilisateur (indicatif).
 * Compare les calories de la portion à la part du repas dans l'objectif journalier,
 * puis tient compte de la densité en protéines selon l'objectif.
 */
export function fitBadge(recipe: RecipeSummary, profile: SportProfile | null | undefined): FitBadge | null {
  if (!profile || profile.targetCalories <= 0 || recipe.kcalPerServing <= 0) {
    return null;
  }
  const mealTarget = profile.targetCalories * MEAL_SHARE[recipe.mealType];
  const gap = Math.abs(recipe.kcalPerServing - mealTarget) / mealTarget;
  const proteinShare = (recipe.proteinPerServing * 4) / recipe.kcalPerServing;
  const needsProtein = profile.goal === 'cut' || profile.goal === 'bulk';
  const proteinOk = !needsProtein || proteinShare >= 0.2;

  if (gap <= 0.25 && proteinOk) {
    return { level: 'good', label: 'Adapté à votre objectif' };
  }
  if (gap <= 0.5) {
    return { level: 'ok', label: proteinOk ? 'Portion à ajuster' : 'Peu protéiné' };
  }
  return {
    level: 'poor',
    label: recipe.kcalPerServing > mealTarget ? 'Trop calorique' : 'Trop léger',
  };
}

/** Portions conseillées pour approcher la part du repas dans l'objectif (au quart de portion). */
export function suggestedServings(recipe: RecipeSummary, profile: SportProfile | null | undefined): number {
  if (!profile || profile.targetCalories <= 0 || recipe.kcalPerServing <= 0) {
    return 1;
  }
  const raw = (profile.targetCalories * MEAL_SHARE[recipe.mealType]) / recipe.kcalPerServing;
  return Math.min(4, Math.max(0.5, Math.round(raw * 4) / 4));
}

/** Date locale au format AAAA-MM-JJ. */
export function isoDate(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Lundi de la semaine contenant la date donnée. */
export function mondayOf(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** Jours restants avant péremption (négatif si dépassée), ou null sans date. */
export function daysUntil(isoDay: string | null, today: Date = new Date()): number | null {
  if (!isoDay) {
    return null;
  }
  const [y, m, d] = isoDay.slice(0, 10).split('-').map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((target - start) / 86_400_000);
}
