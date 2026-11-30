// Types partagés entre le site web et l'application mobile (miroir des DTO de l'API).

export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'bulk' | 'cut' | 'maintain' | 'endurance';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pre_workout' | 'post_workout';
export type Aisle =
  | 'fruits_vegetables'
  | 'meat_fish'
  | 'dairy_eggs'
  | 'grocery'
  | 'bakery'
  | 'frozen'
  | 'drinks'
  | 'other';
export type AddedVia = 'manual' | 'photo' | 'voice' | 'barcode' | 'shopping';
export type DietFlag = 'vegetarian' | 'vegan' | 'glutenFree' | 'lactoseFree';

export const SEX_LABELS: Record<Sex, string> = { male: 'Homme', female: 'Femme' };

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sédentaire',
  light: 'Légèrement actif (1 à 3 séances/semaine)',
  moderate: 'Actif (3 à 5 séances/semaine)',
  active: 'Très actif (6 à 7 séances/semaine)',
  very_active: 'Extrêmement actif (bi-quotidien, métier physique)',
};

export const GOAL_LABELS: Record<Goal, string> = {
  bulk: 'Prise de masse',
  cut: 'Sèche',
  maintain: 'Maintien',
  endurance: 'Endurance',
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  snack: 'Collation',
  pre_workout: 'Avant séance',
  post_workout: 'Après séance',
};

export const AISLE_LABELS: Record<Aisle, string> = {
  fruits_vegetables: 'Fruits et légumes',
  meat_fish: 'Viandes et poissons',
  dairy_eggs: 'Crèmerie et œufs',
  grocery: 'Épicerie',
  bakery: 'Boulangerie',
  frozen: 'Surgelés',
  drinks: 'Boissons',
  other: 'Divers',
};

export const DIET_LABELS: Record<DietFlag, string> = {
  vegetarian: 'Végétarien',
  vegan: 'Végétalien',
  glutenFree: 'Sans gluten',
  lactoseFree: 'Sans lactose',
};

export const DIET_FLAGS = Object.keys(DIET_LABELS) as DietFlag[];

export interface Tokens {
  token: string;
  refresh_token: string;
}

export interface User {
  id: number;
  email: string;
  displayName: string;
  roles: string[];
  healthConsentAt: string | null;
  createdAt: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
}

export interface DietFlags {
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  lactoseFree: boolean;
}

export interface ProfileInput extends DietFlags {
  birthDate: string;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  allergies: string[];
  healthDataConsent: boolean;
}

export interface SportProfile extends Omit<ProfileInput, 'healthDataConsent'> {
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
}

export interface Ingredient {
  id: number;
  name: string;
  ciqualCode: string | null;
  aisle: Aisle;
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
}

export interface RecipeSummary extends DietFlags {
  id: number;
  title: string;
  prepMinutes: number;
  servings: number;
  mealType: MealType;
  imageUrl: string | null;
  kcalPerServing: number;
  proteinPerServing: number;
  carbsPerServing: number;
  fatPerServing: number;
  ratingAverage: number;
  ratingCount: number;
}

export interface RecipeIngredient {
  id: number;
  ingredient: Ingredient;
  grams: number;
}

export interface Recipe extends RecipeSummary {
  description: string;
  steps: string[];
  isPublic: boolean;
  authorId: number | null;
  ingredients: RecipeIngredient[];
}

export interface RecipeInput extends DietFlags {
  title: string;
  description: string;
  steps: string[];
  prepMinutes: number;
  servings: number;
  mealType: MealType;
  isPublic: boolean;
  ingredients: { ingredientId: number; grams: number }[];
}

export interface RecipeFilters extends Partial<DietFlags> {
  title?: string;
  mealType?: MealType;
  maxMinutes?: number;
  maxKcal?: number;
  minProtein?: number;
  page?: number;
}

export interface Favorite {
  id: number;
  recipe: RecipeSummary;
}

export interface Rating {
  id: number;
  score: number;
  comment: string | null;
  authorName: string;
  createdAt: string;
}

export interface Nutriments {
  kcal: number | null;
  protein: number | null;
  carbs: number | null;
  sugars: number | null;
  fat: number | null;
  saturatedFat: number | null;
  fiber: number | null;
  salt: number | null;
}

export type Grade = 'a' | 'b' | 'c' | 'd' | 'e';

export interface Product {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  nutriScore: Grade | null;
  novaGroup: 1 | 2 | 3 | 4 | null;
  ecoScore: Grade | null;
  allergens: string[];
  additives: string[];
  nutriments: Nutriments;
  quantityGrams: number | null;
  ingredient: Ingredient | null;
}

export interface FridgeItem {
  id: number;
  label: string;
  ingredient: Ingredient | null;
  product: Product | null;
  quantityGrams: number | null;
  expiresAt: string | null;
  addedVia: AddedVia;
  createdAt: string;
}

export interface FridgeItemInput {
  label?: string;
  ingredientId?: number | null;
  barcode?: string | null;
  quantityGrams?: number | null;
  expiresAt?: string | null;
  addedVia?: AddedVia;
}

export interface Suggestion {
  recipe: RecipeSummary;
  score: number;
  availableRatio: number;
  missing: { name: string; grams: number }[];
}

export interface DetectedItem {
  label: string;
  ingredientId: number | null;
  ingredientName: string | null;
  grams: number | null;
  confidence: number;
}

export interface AiJob {
  id: number;
  type: 'photo' | 'voice';
  status: 'pending' | 'done' | 'failed';
  transcript: string | null;
  items: DetectedItem[];
  error: string | null;
}

export interface ShoppingListItem {
  id: number;
  label: string;
  ingredient: Ingredient | null;
  grams: number | null;
  aisle: Aisle;
  checked: boolean;
}

export interface ShoppingList {
  id: number;
  name: string;
  createdAt: string;
  items: ShoppingListItem[];
}

export interface ShoppingScanResult {
  product: Product;
  matchedItem: ShoppingListItem | null;
  fridgeItem: FridgeItem;
}

export interface MealPlan {
  id: number;
  date: string;
  mealType: MealType;
  recipe: RecipeSummary;
  servings: number;
}

export interface MealLog {
  id: number;
  eatenAt: string;
  recipe: RecipeSummary | null;
  label: string;
  servings: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface MacroTotals {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface Dashboard {
  date: string;
  target: MacroTotals | null;
  day: MacroTotals;
  week: (MacroTotals & { date: string })[];
  expiringSoon: { id: number; label: string; expiresAt: string }[];
}

/** Fichier à envoyer : Blob/File sur le web, descripteur { uri, name, type } sur React Native. */
export type UploadFile = Blob | { uri: string; name: string; type: string };
