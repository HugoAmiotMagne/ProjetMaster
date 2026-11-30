import type {
  AiJob,
  Dashboard,
  Favorite,
  FridgeItem,
  FridgeItemInput,
  Ingredient,
  MealLog,
  MealPlan,
  MealType,
  Product,
  ProfileInput,
  Rating,
  Recipe,
  RecipeFilters,
  RecipeInput,
  RecipeSummary,
  RegisterInput,
  ShoppingList,
  ShoppingListItem,
  ShoppingScanResult,
  SportProfile,
  Suggestion,
  Tokens,
  UploadFile,
  User,
} from '@fitfridge/shared-types';

/** Stockage des jetons : localStorage sur le web, SecureStore sur mobile. */
export interface TokenStorage {
  get(): Promise<Tokens | null>;
  set(tokens: Tokens | null): Promise<void>;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ApiOptions {
  baseUrl: string;
  storage: TokenStorage;
  /** Appelé quand la session ne peut plus être renouvelée (redirection vers la connexion). */
  onSessionExpired?: () => void;
  fetch?: typeof fetch;
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  method?: string;
  body?: unknown;
  form?: FormData;
  query?: Query;
  auth?: boolean;
}

const iri = (resource: string, id: number | string): string => `/api/${resource}/${id}`;

/** Extrait un message lisible d'une réponse d'erreur (Symfony, API Platform ou lexik JWT). */
async function errorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as Record<string, unknown>;
    const violations = data.violations;
    if (Array.isArray(violations) && violations.length > 0) {
      return violations
        .map((v: { title?: string; message?: string }) => v.title ?? v.message ?? '')
        .filter(Boolean)
        .join(' ');
    }
    const text = data.detail ?? data.message ?? data.title;
    if (typeof text === 'string' && text !== '') {
      return text === 'Invalid credentials.' ? 'Adresse e-mail ou mot de passe incorrect.' : text;
    }
  } catch {
    // Corps vide ou non JSON : message générique ci-dessous.
  }
  return `Erreur ${response.status}`;
}

export function createApi(options: ApiOptions) {
  const doFetch = options.fetch ?? fetch;
  const baseUrl = options.baseUrl.replace(/\/$/, '');
  let refreshing: Promise<Tokens | null> | null = null;

  function buildUrl(path: string, query?: Query): string {
    const params = Object.entries(query ?? {})
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    return baseUrl + path + (params.length > 0 ? `?${params.join('&')}` : '');
  }

  /** Renouvelle le jeton d'accès ; les appels simultanés partagent la même requête. */
  function refresh(): Promise<Tokens | null> {
    refreshing ??= (async () => {
      try {
        const current = await options.storage.get();
        if (!current) {
          return null;
        }
        const response = await doFetch(buildUrl('/api/token/refresh'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: current.refresh_token }),
        });
        if (!response.ok) {
          await options.storage.set(null);
          return null;
        }
        const tokens = (await response.json()) as Tokens;
        await options.storage.set(tokens);
        return tokens;
      } catch {
        return null;
      } finally {
        refreshing = null;
      }
    })();
    return refreshing;
  }

  async function request<T>(path: string, opts: RequestOptions = {}, retried = false): Promise<T> {
    const method = opts.method ?? 'GET';
    const headers: Record<string, string> = { Accept: 'application/json' };
    let body: BodyInit | undefined;
    if (opts.form) {
      body = opts.form;
    } else if (opts.body !== undefined) {
      // API Platform exige ce type de contenu pour PATCH.
      headers['Content-Type'] = method === 'PATCH' ? 'application/merge-patch+json' : 'application/json';
      body = JSON.stringify(opts.body);
    }
    const useAuth = opts.auth !== false;
    if (useAuth) {
      const tokens = await options.storage.get();
      if (tokens) {
        headers.Authorization = `Bearer ${tokens.token}`;
      }
    }

    const response = await doFetch(buildUrl(path, opts.query), { method, headers, body });

    if (response.status === 401 && useAuth && !retried) {
      if (await refresh()) {
        return request<T>(path, opts, true);
      }
      options.onSessionExpired?.();
    }
    if (!response.ok) {
      throw new ApiError(response.status, await errorMessage(response));
    }
    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }

  function upload<T>(path: string, file: UploadFile): Promise<T> {
    const form = new FormData();
    // Sur React Native, FormData accepte un descripteur { uri, name, type }.
    form.append('file', file as Blob);
    return request<T>(path, { method: 'POST', form });
  }

  const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

  function fridgeBody(input: FridgeItemInput): Record<string, unknown> {
    const body: Record<string, unknown> = {};
    if (input.label !== undefined) body.label = input.label;
    if (input.quantityGrams !== undefined) body.quantityGrams = input.quantityGrams;
    if (input.expiresAt !== undefined) body.expiresAt = input.expiresAt;
    if (input.addedVia !== undefined) body.addedVia = input.addedVia;
    if (input.ingredientId !== undefined) {
      body.ingredient = input.ingredientId === null ? null : iri('ingredients', input.ingredientId);
    }
    if (input.barcode !== undefined) {
      body.product = input.barcode === null ? null : iri('products', input.barcode);
    }
    return body;
  }

  const api = {
    // --- Compte -----------------------------------------------------------
    register: (input: RegisterInput) =>
      request<User>('/api/register', { method: 'POST', body: input, auth: false }),

    async login(email: string, password: string): Promise<User> {
      const tokens = await request<Tokens>('/api/login', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), password },
        auth: false,
      });
      await options.storage.set(tokens);
      return api.me();
    },

    logout: () => options.storage.set(null),
    hasSession: async () => (await options.storage.get()) !== null,
    me: () => request<User>('/api/me'),
    exportData: () => request<Record<string, unknown>>('/api/me/export'),

    async deleteAccount(): Promise<void> {
      await request<void>('/api/me', { method: 'DELETE' });
      await options.storage.set(null);
    },

    // --- Profil sportif ---------------------------------------------------
    async getProfile(): Promise<SportProfile | null> {
      try {
        return await request<SportProfile>('/api/me/profile');
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    saveProfile: (input: ProfileInput) =>
      request<SportProfile>('/api/me/profile', { method: 'PUT', body: input }),

    // --- Ingrédients et recettes -------------------------------------------
    searchIngredients: (name: string) =>
      request<Ingredient[]>('/api/ingredients', { query: { name, itemsPerPage: 20 } }),

    recipes: (filters: RecipeFilters = {}) =>
      request<RecipeSummary[]>('/api/recipes', {
        query: {
          title: filters.title,
          mealType: filters.mealType,
          'prepMinutes[lte]': filters.maxMinutes,
          'kcalPerServing[lte]': filters.maxKcal,
          'proteinPerServing[gte]': filters.minProtein,
          vegetarian: filters.vegetarian || undefined,
          vegan: filters.vegan || undefined,
          glutenFree: filters.glutenFree || undefined,
          lactoseFree: filters.lactoseFree || undefined,
          page: filters.page,
        },
      }),
    recipe: (id: number) => request<Recipe>(iri('recipes', id)),
    createRecipe: ({ ingredients, ...rest }: RecipeInput) =>
      request<Recipe>('/api/recipes', {
        method: 'POST',
        body: {
          ...rest,
          ingredients: ingredients.map((line) => ({
            ingredient: iri('ingredients', line.ingredientId),
            grams: line.grams,
          })),
        },
      }),
    deleteRecipe: (id: number) => request<void>(iri('recipes', id), { method: 'DELETE' }),

    favorites: () => request<Favorite[]>('/api/favorites'),
    addFavorite: (recipeId: number) =>
      request<Favorite>('/api/favorites', { method: 'POST', body: { recipe: iri('recipes', recipeId) } }),
    removeFavorite: (favoriteId: number) => request<void>(iri('favorites', favoriteId), { method: 'DELETE' }),

    ratings: (recipeId: number) =>
      request<Rating[]>('/api/ratings', { query: { recipe: iri('recipes', recipeId) } }),
    rate: (recipeId: number, score: number, comment: string | null = null) =>
      request<Rating>('/api/ratings', {
        method: 'POST',
        body: { recipe: iri('recipes', recipeId), score, comment },
      }),

    // --- Frigo --------------------------------------------------------------
    fridge: () => request<FridgeItem[]>('/api/fridge_items'),
    addFridgeItem: (input: FridgeItemInput) =>
      request<FridgeItem>('/api/fridge_items', { method: 'POST', body: fridgeBody(input) }),
    updateFridgeItem: (id: number, input: FridgeItemInput) =>
      request<FridgeItem>(iri('fridge_items', id), { method: 'PATCH', body: fridgeBody(input) }),
    deleteFridgeItem: (id: number) => request<void>(iri('fridge_items', id), { method: 'DELETE' }),
    suggestions: () => request<Suggestion[]>('/api/fridge/suggestions'),

    scanPhoto: (file: UploadFile) => upload<AiJob>('/api/fridge/scan/photo', file),
    scanVoice: (file: UploadFile) => upload<AiJob>('/api/fridge/scan/voice', file),
    aiJob: (id: number) => request<AiJob>(`/api/ai-jobs/${id}`),

    /** Interroge l'analyse jusqu'à son terme (traitement asynchrone côté serveur). */
    async waitForJob(job: AiJob, intervalMs = 1500, timeoutMs = 120_000): Promise<AiJob> {
      const deadline = Date.now() + timeoutMs;
      let current = job;
      while (current.status === 'pending') {
        if (Date.now() > deadline) {
          throw new ApiError(504, "L'analyse prend trop de temps. Réessayez.");
        }
        await sleep(intervalMs);
        current = await api.aiJob(job.id);
      }
      if (current.status === 'failed') {
        throw new ApiError(502, current.error ?? "L'analyse a échoué.");
      }
      return current;
    },

    product: (barcode: string) => request<Product>(iri('products', barcode)),

    // --- Liste de courses ---------------------------------------------------
    shoppingLists: () => request<ShoppingList[]>('/api/shopping_lists'),
    shoppingList: (id: number) => request<ShoppingList>(iri('shopping_lists', id)),
    createShoppingList: (name: string) =>
      request<ShoppingList>('/api/shopping_lists', { method: 'POST', body: { name } }),
    generateShoppingList: (from: string, to: string) =>
      request<ShoppingList>('/api/shopping/generate', { method: 'POST', body: { from, to } }),
    deleteShoppingList: (id: number) => request<void>(iri('shopping_lists', id), { method: 'DELETE' }),
    addShoppingItem: (listId: number, label: string, grams: number | null = null) =>
      request<ShoppingListItem>('/api/shopping_list_items', {
        method: 'POST',
        body: { list: iri('shopping_lists', listId), label, grams },
      }),
    /** Cocher un article l'ajoute au frigo côté serveur. */
    setShoppingItemChecked: (itemId: number, checked: boolean) =>
      request<ShoppingListItem>(iri('shopping_list_items', itemId), { method: 'PATCH', body: { checked } }),
    deleteShoppingItem: (itemId: number) =>
      request<void>(iri('shopping_list_items', itemId), { method: 'DELETE' }),
    scanShopping: (listId: number, barcode: string) =>
      request<ShoppingScanResult>(`/api/shopping/${listId}/scan`, { method: 'POST', body: { barcode } }),

    // --- Planning et journal --------------------------------------------------
    mealPlans: (from: string, to: string) =>
      request<MealPlan[]>('/api/meal_plans', { query: { 'date[after]': from, 'date[before]': to } }),
    addMealPlan: (date: string, mealType: MealType, recipeId: number, servings = 1) =>
      request<MealPlan>('/api/meal_plans', {
        method: 'POST',
        body: { date, mealType, recipe: iri('recipes', recipeId), servings },
      }),
    deleteMealPlan: (id: number) => request<void>(iri('meal_plans', id), { method: 'DELETE' }),

    mealLogs: (fromIso: string, toIso: string) =>
      request<MealLog[]>('/api/meal_logs', {
        query: { 'eatenAt[after]': fromIso, 'eatenAt[strictly_before]': toIso },
      }),
    logRecipe: (recipeId: number, servings = 1, eatenAt: Date = new Date()) =>
      request<MealLog>('/api/meal_logs', {
        method: 'POST',
        body: { recipe: iri('recipes', recipeId), servings, eatenAt: eatenAt.toISOString() },
      }),
    logFreeMeal: (
      meal: { label: string; kcal: number; proteinG: number; carbsG: number; fatG: number },
      eatenAt: Date = new Date(),
    ) => request<MealLog>('/api/meal_logs', { method: 'POST', body: { ...meal, eatenAt: eatenAt.toISOString() } }),
    deleteMealLog: (id: number) => request<void>(iri('meal_logs', id), { method: 'DELETE' }),

    dashboard: (date?: string) =>
      request<Dashboard>('/api/dashboard', {
        query: { date, tz: Intl.DateTimeFormat().resolvedOptions().timeZone },
      }),
  };

  return api;
}

export type Api = ReturnType<typeof createApi>;
