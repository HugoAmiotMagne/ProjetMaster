from app.matching import match_recipes
from app.schemas import FridgeEntry, MatchRequest, RecipeEntry, RecipeIngredientEntry, Weights

WEIGHTS = Weights(availability=0.5, calories=0.2, speed=0.15, expiry=0.15)


def recipe(recipe_id: int, ingredients: list[tuple[int, float]], prep: int = 20, kcal: float = 600):
    return RecipeEntry(
        id=recipe_id,
        prep_minutes=prep,
        kcal_per_serving=kcal,
        ingredients=[
            RecipeIngredientEntry(ingredient_id=i, name=f"ing{i}", grams=g) for i, g in ingredients
        ],
    )


def test_fully_available_recipe_ranks_first():
    request = MatchRequest(
        fridge=[FridgeEntry(ingredient_id=1, grams=500), FridgeEntry(ingredient_id=2, grams=200)],
        recipes=[recipe(10, [(1, 200), (3, 100)]), recipe(11, [(1, 200), (2, 100)])],
        target_meal_calories=600,
    )
    results = match_recipes(request, WEIGHTS)
    assert [r.recipe_id for r in results] == [11, 10]
    assert results[0].available_ratio == 1
    assert results[0].missing == []


def test_missing_grams_are_reported():
    request = MatchRequest(
        fridge=[FridgeEntry(ingredient_id=1, grams=50)],
        recipes=[recipe(10, [(1, 200), (2, 100)])],
    )
    result = match_recipes(request, WEIGHTS)[0]
    assert result.available_ratio == 0.125
    assert {(m.ingredient_id, m.grams) for m in result.missing} == {(1, 150.0), (2, 100.0)}


def test_unknown_quantity_counts_as_available():
    request = MatchRequest(
        fridge=[FridgeEntry(ingredient_id=1, grams=None)],
        recipes=[recipe(10, [(1, 900)])],
    )
    assert match_recipes(request, WEIGHTS)[0].available_ratio == 1


def test_expiring_products_raise_score():
    recipes = [recipe(10, [(1, 100)])]
    fresh = MatchRequest(
        fridge=[FridgeEntry(ingredient_id=1, grams=100, days_to_expiry=10)], recipes=recipes
    )
    expiring = MatchRequest(
        fridge=[FridgeEntry(ingredient_id=1, grams=100, days_to_expiry=1)], recipes=recipes
    )
    assert match_recipes(expiring, WEIGHTS)[0].score > match_recipes(fresh, WEIGHTS)[0].score


def test_duplicate_fridge_lines_are_merged():
    request = MatchRequest(
        fridge=[FridgeEntry(ingredient_id=1, grams=60), FridgeEntry(ingredient_id=1, grams=40)],
        recipes=[recipe(10, [(1, 100)])],
    )
    assert match_recipes(request, WEIGHTS)[0].available_ratio == 1


def test_custom_weights_and_limit():
    request = MatchRequest(
        fridge=[],
        recipes=[recipe(10, [(1, 100)], prep=10), recipe(11, [(1, 100)], prep=50)],
        weights=Weights(availability=0, calories=0, speed=1, expiry=0),
        limit=1,
    )
    results = match_recipes(request, WEIGHTS)
    assert len(results) == 1
    assert results[0].recipe_id == 10
