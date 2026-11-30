# Référence de l'API

Base : `http://localhost:8000`. Toutes les routes sauf inscription, connexion et rafraîchissement exigent
`Authorization: Bearer <jeton>`. Format JSON ; `PATCH` attend `Content-Type: application/merge-patch+json`.
Les relations s'écrivent en IRI (`"/api/recipes/3"`).

## Authentification et compte

| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| POST | `/api/register` | `email`, `password` (10+), `displayName` | 201 utilisateur |
| POST | `/api/login` | `email`, `password` | `token`, `refresh_token` |
| POST | `/api/token/refresh` | `refresh_token` | nouveaux jetons |
| GET | `/api/me` | | utilisateur |
| GET | `/api/me/export` | | toutes les données (RGPD) |
| DELETE | `/api/me` | | 204, compte supprimé |
| GET | `/api/me/profile` | | profil sportif ou 404 |
| PUT | `/api/me/profile` | profil + `healthDataConsent: true` | profil avec besoins calculés |

## Cas d'usage

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/fridge/suggestions` | Recettes triées par score, avec ingrédients manquants |
| POST | `/api/fridge/scan/photo` | Champ multipart `file` → 202 analyse en attente |
| POST | `/api/fridge/scan/voice` | Champ multipart `file` → 202 analyse en attente |
| GET | `/api/ai-jobs/{id}` | État de l'analyse : `pending`, `done` (avec `items`), `failed` |
| POST | `/api/shopping/generate` | `from`, `to` (dates) → liste = planning − frigo |
| POST | `/api/shopping/{id}/scan` | `barcode` → produit, article coché, ajout au frigo |
| GET | `/api/dashboard?date=&tz=` | Apports du jour et de la semaine, objectif, péremptions |

## Ressources API Platform

Décrites en détail dans la documentation générée : `/api/docs`.

| Ressource | Opérations | Filtres |
|---|---|---|
| `/api/ingredients` | liste, détail (création et modification : admin) | `name`, `aisle` |
| `/api/recipes` | CRUD (modification : auteur ou admin) | `title`, `mealType`, `prepMinutes[lte]`, `kcalPerServing[lte]`, `proteinPerServing[gte]`, `vegetarian`, `vegan`, `glutenFree`, `lactoseFree`, `order[...]` |
| `/api/favorites` | liste, ajout (idempotent), suppression | |
| `/api/ratings` | liste, publication (une note par utilisateur et par recette) | `recipe` |
| `/api/products/{barcode}` | fiche produit (Open Food Facts, mise en cache) | |
| `/api/fridge_items` | CRUD | `expiresAt[before]`, `expiresAt[after]` |
| `/api/shopping_lists` | liste, détail, création, suppression | |
| `/api/shopping_list_items` | ajout, modification (cocher = ajout au frigo), suppression | |
| `/api/meal_plans` | CRUD | `date[after]`, `date[before]` |
| `/api/meal_logs` | liste, ajout (recette ou saisie libre), suppression | `eatenAt[after]`, `eatenAt[strictly_before]` |

Pagination : `page`, `itemsPerPage` (30 par défaut, 100 maximum).
