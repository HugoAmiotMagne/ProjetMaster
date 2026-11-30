# Architecture

```
[App mobile Expo]   [Site Next.js]
          \            /
     packages/api-client (fetch, JWT, refresh)
               |
   [API Symfony / API Platform] ── PostgreSQL
        |          |        \── Redis (cache, verrous, file Messenger)
        |          └── [Worker Messenger] ──┐
        |                                   ▼
        └────────────────────────► [Service IA FastAPI] ──► Claude (vision, extraction), Whisper
        └── Open Food Facts (codes-barres)
```

## Répartition des responsabilités

| Élément | Rôle |
|---|---|
| API Symfony | Seule porte d'entrée des clients. Authentification, règles métier, persistance. |
| Service IA | Sans état et sans base de données. Appelé uniquement par l'API (jeton interne). |
| Worker | Traite les analyses photo et voix hors de la requête HTTP. |
| `api-client` | Une seule implémentation des appels pour le web et le mobile. |

## Choix à justifier en soutenance

**CRUD par API Platform, cas d'usage par contrôleurs.** Les ressources simples (recettes, frigo, planning,
journal, listes) sont exposées par API Platform avec des *State Processors* pour la logique d'écriture
(calcul nutritionnel, ajout au frigo d'un article coché). Les cas d'usage transverses (profil, suggestions,
génération de liste, tableau de bord, RGPD) sont des contrôleurs fins qui délèguent à des services.
Conséquence : ces dernières routes ne figurent pas dans l'OpenAPI générée ; elles sont décrites dans `docs/api.md`.

**Cloisonnement des données.** `OwnerExtension` ajoute le filtre « propriétaire » à toutes les requêtes Doctrine
d'API Platform (collections et éléments, donc aussi la résolution des IRI). Une ressource d'autrui répond 404.
`OwnerListener` renseigne le propriétaire à la création.

**Analyses IA asynchrones.** L'envoi d'une photo crée un `AiJob` (réponse 202) et publie un message Messenger.
Le worker appelle le service IA, normalise les aliments vers la table `Ingredient`, puis supprime le fichier.
Le client interroge `GET /api/ai-jobs/{id}`. L'utilisateur valide toujours la liste détectée avant l'ajout.

**Score de correspondance.** Calculé par le service IA (`app/matching.py`, fonctions pures testées) :

```
score = 0,5 × couverture des ingrédients (au gramme)
      + 0,2 × adéquation calorique (portion vs objectif journalier / 3)
      + 0,15 × rapidité (0 à partir de 60 min)
      + 0,15 × part d'ingrédients proches de la péremption (≤ 3 jours)
```

Les poids sont configurables par variables d'environnement (`WEIGHT_*`) ou par requête. L'API écarte au
préalable les recettes incompatibles avec le régime et les allergies du profil.

**Besoins caloriques.** Mifflin-St Jeor × coefficient d'activité, puis ajustement selon l'objectif
(sèche −15 %, prise de masse +10 %, endurance +5 %). Protéines en g/kg selon l'objectif, lipides à 25 % des
calories, glucides pour le reste (`NutritionCalculator`).

**Cache Open Food Facts.** Table `product` (30 jours) + Redis (1 heure, y compris les produits inconnus).

## Écarts par rapport au cadrage initial

- **Stockage S3/MinIO non mis en place.** Les seuls fichiers reçus (photos, enregistrements) sont supprimés
  après analyse : un volume temporaire partagé entre l'API et le worker suffit. À ajouter si les recettes
  doivent accepter des images téléversées (aujourd'hui : URL d'image).
- **YOLO non retenu** : la vision passe par un LLM multimodal, plus simple à maintenir pour ce périmètre.
- **Scan caméra et dictée sur mobile uniquement** ; le site propose la saisie du code-barres et l'envoi de photo.

## Pistes d'amélioration

Notifications push de péremption, tests fonctionnels de l'API (ApiTestCase), pagination Hydra côté clients,
cookie HttpOnly pour les jetons du site, modération des recettes publiques, déploiement (FrankenPHP, EAS Build).
