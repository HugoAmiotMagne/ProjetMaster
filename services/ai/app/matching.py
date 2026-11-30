"""Score de correspondance frigo → recettes (fonctions pures, testables)."""

from .schemas import (
    FridgeEntry,
    MatchRequest,
    MatchResult,
    MissingIngredient,
    RecipeEntry,
    Weights,
)

EXPIRY_WINDOW_DAYS = 3
SLOW_RECIPE_MINUTES = 60


def _merge_fridge(fridge: list[FridgeEntry]) -> dict[int, FridgeEntry]:
    """Fusionne les lignes du frigo portant sur le même ingrédient."""
    merged: dict[int, FridgeEntry] = {}
    for entry in fridge:
        current = merged.get(entry.ingredient_id)
        if current is None:
            merged[entry.ingredient_id] = entry.model_copy()
            continue
        if current.grams is None or entry.grams is None:
            current.grams = None
        else:
            current.grams += entry.grams
        days = [d for d in (current.days_to_expiry, entry.days_to_expiry) if d is not None]
        current.days_to_expiry = min(days) if days else None
    return merged


def score_recipe(
    recipe: RecipeEntry,
    fridge: dict[int, FridgeEntry],
    target_meal_calories: float | None,
    weights: Weights,
) -> MatchResult:
    missing: list[MissingIngredient] = []
    coverage_total = 0.0
    expiring_used = 0

    for ingredient in recipe.ingredients:
        entry = fridge.get(ingredient.ingredient_id)
        if entry is None:
            coverage = 0.0
        elif entry.grams is None:
            coverage = 1.0
        else:
            coverage = min(1.0, entry.grams / ingredient.grams)
        coverage_total += coverage

        if coverage < 1.0:
            missing.append(
                MissingIngredient(
                    ingredient_id=ingredient.ingredient_id,
                    name=ingredient.name,
                    grams=round(ingredient.grams * (1 - coverage), 1),
                )
            )
        if (
            entry is not None
            and coverage > 0
            and entry.days_to_expiry is not None
            and entry.days_to_expiry <= EXPIRY_WINDOW_DAYS
        ):
            expiring_used += 1

    count = len(recipe.ingredients)
    available_ratio = coverage_total / count if count else 0.0
    expiry_use = expiring_used / count if count else 0.0

    if target_meal_calories is None:
        calorie_fit = 0.5
    else:
        gap = abs(recipe.kcal_per_serving - target_meal_calories) / target_meal_calories
        calorie_fit = max(0.0, 1.0 - gap)

    speed = max(0.0, 1.0 - recipe.prep_minutes / SLOW_RECIPE_MINUTES)

    total_weight = weights.availability + weights.calories + weights.speed + weights.expiry
    if total_weight <= 0:
        score = 0.0
    else:
        score = (
            weights.availability * available_ratio
            + weights.calories * calorie_fit
            + weights.speed * speed
            + weights.expiry * expiry_use
        ) / total_weight

    return MatchResult(
        recipe_id=recipe.id,
        score=round(score, 4),
        available_ratio=round(available_ratio, 4),
        calorie_fit=round(calorie_fit, 4),
        speed=round(speed, 4),
        expiry_use=round(expiry_use, 4),
        missing=missing,
    )


def match_recipes(request: MatchRequest, default_weights: Weights) -> list[MatchResult]:
    weights = request.weights or default_weights
    fridge = _merge_fridge(request.fridge)
    results = [
        score_recipe(recipe, fridge, request.target_meal_calories, weights)
        for recipe in request.recipes
    ]
    results.sort(key=lambda r: (-r.score, len(r.missing)))
    return results[: request.limit]
