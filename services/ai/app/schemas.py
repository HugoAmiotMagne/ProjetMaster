from pydantic import BaseModel, Field


class DetectedItem(BaseModel):
    """Aliment détecté sur une photo ou dans une phrase dictée."""

    name: str = Field(min_length=1, max_length=120, description="Nom en français, au singulier")
    quantity_grams: float | None = Field(default=None, ge=0, le=20000)
    confidence: float = Field(default=0.5, ge=0, le=1)


class VisionResponse(BaseModel):
    items: list[DetectedItem]


class SpeechResponse(BaseModel):
    transcript: str
    items: list[DetectedItem]


class FridgeEntry(BaseModel):
    ingredient_id: int
    # None = quantité inconnue : l'ingrédient est considéré comme disponible.
    grams: float | None = Field(default=None, ge=0)
    days_to_expiry: int | None = None


class RecipeIngredientEntry(BaseModel):
    ingredient_id: int
    name: str
    grams: float = Field(gt=0)


class RecipeEntry(BaseModel):
    id: int
    prep_minutes: int = Field(ge=0)
    kcal_per_serving: float = Field(ge=0)
    ingredients: list[RecipeIngredientEntry]


class Weights(BaseModel):
    availability: float = Field(ge=0)
    calories: float = Field(ge=0)
    speed: float = Field(ge=0)
    expiry: float = Field(ge=0)


class MatchRequest(BaseModel):
    fridge: list[FridgeEntry]
    recipes: list[RecipeEntry]
    # Calories visées pour un repas ; None = critère neutre.
    target_meal_calories: float | None = Field(default=None, gt=0)
    weights: Weights | None = None
    limit: int = Field(default=20, ge=1, le=100)


class MissingIngredient(BaseModel):
    ingredient_id: int
    name: str
    grams: float


class MatchResult(BaseModel):
    recipe_id: int
    score: float
    available_ratio: float
    calorie_fit: float
    speed: float
    expiry_use: float
    missing: list[MissingIngredient]


class MatchResponse(BaseModel):
    results: list[MatchResult]
