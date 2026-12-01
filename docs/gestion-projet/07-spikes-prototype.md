# 7. Le pont : spikes et prototype

Avant la première ligne de code de production, on lève les incertitudes techniques (spikes) et on valide les
écrans avec le sportif (prototype). Chaque décision est reportée dans le ticket concerné
([`06-backlog-m1.md`](06-backlog-m1.md)) sous forme de contrainte technique ou de règle d'écran.

## Prototype cliquable

Fichier : [`prototype/index.html`](prototype/index.html) — à ouvrir dans un navigateur (aucune installation).

| Écran | Tickets | Ce qu'on fait valider au sportif |
|---|---|---|
| 1. Frigo | FF-01, FF-04 | Le bouton principal est-il le bon ? La pastille « bientôt périmé » est-elle comprise ? |
| 2. Photo | FF-01 | Une photo suffit-elle, ou faut-il enchaîner frigo + placard ? |
| 3. Analyse | FF-02 | Les messages d'attente et d'échec (case « Simuler un échec ») |
| 4. Validation | FF-03, FF-04 | Corriger une quantité et choisir une date en moins de 30 s |
| 5. Que puis-je cuisiner ? | FF-05, FF-06, FF-07 | Les deux sections, les filtres, « Ajouter à ma liste » |
| 6. Liste de courses | FF-07 | Les manquants arrivent au bon rayon, sans doublon |
| 7. Recette | FF-08, FF-09 | La jauge face à l'objectif du repas, « J'ai cuisiné cette recette » |

Déroulé de la séance de validation (théorique) : 3 sportifs testeurs, scénario « tu rentres de la salle à 20 h,
tu as faim » ; on observe sans aider, on note où ils hésitent. Chaque retour devient une modification du prototype
(nouvelle version) ou une règle d'écran dans le ticket. L'écran livré devra être **identique** au prototype validé,
libellés compris.

Versionnement : une adresse par itération, par exemple `proto-v0-2-0.fitfridge.fr` ; un prototype refusé est
supprimé sans dette.

## Spikes techniques

Un spike est un test technique jetable, limité dans le temps, qui répond à **une** question. Son résultat est une
décision, reportée dans un ticket.

### SP-01 · Vision : un LLM multimodal ou un détecteur d'objets (YOLO) ?

| | |
|---|---|
| Question | Quelle approche reconnaît le mieux le contenu d'un frigo réel, avec une estimation de quantité ? |
| Durée max | 1 jour |
| Protocole | 15 photos de frigos réels (pleins, à moitié vides, mal éclairés). Pour chaque photo, liste de référence faite à la main. Mesures : rappel (aliments trouvés / aliments réels), précision, temps de réponse, coût par photo. |
| Seuil d'acceptation | Rappel ≥ 70 % : au-delà, corriger la détection reste plus rapide que tout saisir à la main. |
| Décision | **LLM multimodal** (déjà consignée dans `docs/architecture.md`) : pas de jeu de données à entraîner, quantités estimées, maintenance plus simple. YOLO non retenu. |
| Report dans les tickets | FF-02 (temps d'attente de 60 s max), FF-03 (la détection n'est qu'une proposition, validation obligatoire). |

### SP-02 · Rapprochement des libellés détectés avec le référentiel d'ingrédients

| | |
|---|---|
| Question | « blanc de poulet », « filets de poulet », « poulet » : le rapprochement par nom normalisé + alias suffit-il ? |
| Durée max | ½ jour |
| Protocole | Passer les libellés produits par SP-01 dans `IngredientNormalizer` ; compter les libellés non rattachés. |
| Seuil d'acceptation | ≥ 85 % des libellés rattachés à un ingrédient de référence. |
| Décision attendue | Si le seuil n'est pas atteint : enrichir les alias du référentiel (données), pas de recherche floue en M1. |
| Report dans les tickets | FF-03 (mention « non reconnu », aliment ajouté sans valeurs nutritionnelles). |

### SP-03 · Temps de réponse des suggestions

| | |
|---|---|
| Question | Le calcul du score pour 500 recettes publiques tient-il en moins d'une seconde ? |
| Durée max | ½ jour |
| Protocole | Générer 500 recettes de test, un frigo de 30 aliments, mesurer `GET /api/fridge/suggestions` (10 appels, médiane et p95). |
| Seuil d'acceptation | p95 < 1 s. |
| Décision attendue | Si dépassé : pré-filtrer côté SQL les recettes qui ont au moins un ingrédient du frigo avant l'appel au service IA. |
| Report dans les tickets | FF-05 (contrainte de temps de réponse). |

### SP-04 · Manquants → liste : calcul côté client ou côté serveur ?

| | |
|---|---|
| Question | Peut-on réutiliser les manquants déjà affichés côté client pour remplir la liste ? |
| Durée max | 2 h |
| Constat | La réponse des suggestions ne donne que `name` et `grams`, sans identifiant d'ingrédient ; le frigo peut avoir changé entre l'affichage et le clic. |
| Décision | Recalcul **côté serveur** à partir de `recipeId` (route `POST /api/shopping/add-missing`) ; on ajoute aussi `ingredientId` à la réponse pour l'affichage. |
| Report dans les tickets | FF-07 (contraintes techniques et tâches). |
