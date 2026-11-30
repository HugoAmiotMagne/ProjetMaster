import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { RecipeSummary, SportProfile, Tokens } from '@fitfridge/shared-types';

import { ApiError, createApi, type TokenStorage } from './client.ts';
import { daysUntil, fitBadge, isoDate, mondayOf, suggestedServings } from './nutrition.ts';

function memoryStorage(initial: Tokens | null = null): TokenStorage & { value: Tokens | null } {
  const storage = {
    value: initial,
    get: async () => storage.value,
    set: async (tokens: Tokens | null) => {
      storage.value = tokens;
    },
  };
  return storage;
}

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('renouvelle le jeton après un 401 puis rejoue la requête', async () => {
  const storage = memoryStorage({ token: 'old', refresh_token: 'r1' });
  const calls: string[] = [];
  const fakeFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const auth = (init?.headers as Record<string, string>).Authorization;
    calls.push(`${init?.method} ${String(url)} ${auth ?? ''}`.trim());
    if (String(url).endsWith('/api/token/refresh')) {
      return json(200, { token: 'new', refresh_token: 'r2' });
    }
    return auth === 'Bearer new' ? json(200, { id: 1 }) : json(401, { message: 'Expired JWT Token' });
  }) as typeof fetch;

  const api = createApi({ baseUrl: 'http://api/', storage, fetch: fakeFetch });
  assert.deepEqual(await api.me(), { id: 1 });
  assert.deepEqual(storage.value, { token: 'new', refresh_token: 'r2' });
  assert.equal(calls.length, 3);
});

test('signale la fin de session quand le renouvellement échoue', async () => {
  const storage = memoryStorage({ token: 'old', refresh_token: 'bad' });
  let expired = false;
  const fakeFetch = (async () => json(401, { message: 'Invalid' })) as typeof fetch;
  const api = createApi({
    baseUrl: 'http://api',
    storage,
    fetch: fakeFetch,
    onSessionExpired: () => {
      expired = true;
    },
  });

  await assert.rejects(api.me(), (error: unknown) => error instanceof ApiError && error.status === 401);
  assert.equal(expired, true);
  assert.equal(storage.value, null);
});

test('PATCH utilise merge-patch et les relations sont envoyées en IRI', async () => {
  const requests: { url: string; init: RequestInit }[] = [];
  const fakeFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    requests.push({ url: String(url), init: init ?? {} });
    return json(200, {});
  }) as typeof fetch;
  const api = createApi({ baseUrl: 'http://api', storage: memoryStorage(), fetch: fakeFetch });

  await api.setShoppingItemChecked(7, true);
  await api.addFridgeItem({ barcode: '3017620422003', ingredientId: 4, addedVia: 'barcode' });
  await api.recipes({ maxMinutes: 20, vegan: true, vegetarian: false });

  assert.equal((requests[0].init.headers as Record<string, string>)['Content-Type'], 'application/merge-patch+json');
  assert.deepEqual(JSON.parse(String(requests[1].init.body)), {
    addedVia: 'barcode',
    ingredient: '/api/ingredients/4',
    product: '/api/products/3017620422003',
  });
  assert.equal(requests[2].url, 'http://api/api/recipes?prepMinutes%5Blte%5D=20&vegan=true');
});

test('les violations de validation deviennent un message lisible', async () => {
  const fakeFetch = (async () =>
    json(422, { violations: [{ title: 'Mot de passe trop court.' }, { title: 'E-mail invalide.' }] })) as typeof fetch;
  const api = createApi({ baseUrl: 'http://api', storage: memoryStorage(), fetch: fakeFetch });

  await assert.rejects(
    api.register({ email: 'x', password: 'y', displayName: 'z' }),
    (error: unknown) => error instanceof ApiError && error.message === 'Mot de passe trop court. E-mail invalide.',
  );
});

test("badge d'adéquation et portions conseillées", () => {
  const profile = { targetCalories: 2400, goal: 'cut' } as SportProfile;
  const recipe = (kcal: number, protein: number): RecipeSummary =>
    ({ mealType: 'lunch', kcalPerServing: kcal, proteinPerServing: protein }) as RecipeSummary;

  // Déjeuner visé : 35 % de 2400 = 840 kcal.
  assert.equal(fitBadge(recipe(800, 60), profile)?.level, 'good');
  assert.equal(fitBadge(recipe(800, 10), profile)?.label, 'Peu protéiné');
  assert.equal(fitBadge(recipe(1500, 60), profile)?.label, 'Trop calorique');
  assert.equal(fitBadge(recipe(800, 60), null), null);
  assert.equal(suggestedServings(recipe(420, 30), profile), 2);
});

test('utilitaires de dates', () => {
  const monday = mondayOf(new Date(2026, 10, 19)); // jeudi 19 novembre 2026
  assert.equal(isoDate(monday), '2026-11-16');
  assert.equal(isoDate(mondayOf(new Date(2026, 10, 22))), '2026-11-16'); // dimanche
  assert.equal(daysUntil('2026-11-18T00:00:00+00:00', new Date(2026, 10, 16, 15)), 2);
  assert.equal(daysUntil(null), null);
});
