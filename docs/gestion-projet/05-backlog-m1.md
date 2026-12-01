# 5. Backlog du milestone M1 — tickets

**Milestone M1 · version 0.2.0**
**Objectif :** savoir quoi cuisiner ce soir avec ce qu'on a.
**Métrique :** sur 10 sportifs testeurs pendant 2 semaines, 7 dîners post-séance sur 10 cuisinés à partir d'une
suggestion ; médiane < 2 min entre la photo du frigo et la recette choisie.
**Contenu :** les stories qui servent cet objectif, et seulement elles.

Une story = un ticket (le ticket FF-0n porte la story US-0n du diagramme `user-stories.drawio`). Chaque ticket contient : la story, les règles métier, les règles d'écran, les contraintes
techniques, les exemples (qui deviennent les tests d'acceptation), les tâches techniques (chacune ≤ ½ journée),
le lien vers l'écran du prototype et l'état actuel dans le dépôt.

## Tableau kanban (Trello)

**Tableau : https://trello.com/b/yVskivkz/fitfridge-milestone-m1-que-puis-je-cuisiner**

Colonnes : **À faire** → **En cours (max 2)** → **En test** → **Terminé**. On tire d'abord ce dont les autres
tickets dépendent. Chaque carte reprend la fiche ci-dessous et une checklist « Tâches techniques ».

| Ordre | Ticket | Story | Dépend de | Estimation | Étiquettes | Colonne |
|---|---|---|---|---|---|---|
| 1 | T-01 | Banc de tests d'acceptation du parcours | — | 1 j | technique | Terminé |
| 2 | FF-01 | Photographier son frigo | — | ½ j | mobile, frigo | Terminé |
| 3 | FF-02 | Suivre l'analyse | FF-01 | ½ j | mobile, api, ia | En test |
| 4 | FF-03 | Valider la détection | FF-02 | 1 j | mobile, frigo | En cours |
| 5 | FF-05 | Faisables d'abord | T-01 | 1 j | api, ia, mobile | En cours |
| 6 | FF-04 | Indiquer la péremption | FF-03 | ½ j | mobile, frigo | À faire |
| 7 | FF-06 | Filtrer post-entraînement / temps | FF-05 | ½ j | api, mobile | À faire |
| 8 | FF-07 | Envoyer les manquants à la liste | FF-05 | 1 j | api, mobile, courses | À faire |
| 9 | FF-08 | Kcal et protéines face à l'objectif | FF-05 | ½ j | mobile | À faire |
| 10 | FF-09 | « J'ai cuisiné cette recette » | FF-05 | 1 j | api, mobile, mesure | À faire |
| 11 | T-02 | Environnement de test déployé | — | 1 j | technique, devops | À faire |

---|---|---|---|---|---|
| 1 | T-01 | Banc de tests d'acceptation du parcours | — | 1 j | technique |
| 2 | FF-01 | Photographier son frigo | — | ½ j | mobile, frigo |
| 3 | FF-02 | Suivre l'analyse | FF-01 | ½ j | mobile, api, ia |
| 4 | FF-03 | Valider la détection | FF-02 | 1 j | mobile, frigo |
| 5 | FF-04 | Indiquer la péremption | FF-03 | ½ j | mobile, frigo |
| 6 | FF-05 | Faisables d'abord | T-01 | 1 j | api, ia, mobile |
| 7 | FF-06 | Filtrer post-entraînement / temps | FF-05 | ½ j | api, mobile |
| 8 | FF-07 | Envoyer les manquants à la liste | FF-05 | 1 j | api, mobile, courses |
| 9 | FF-08 | Kcal et protéines face à l'objectif | FF-05 | ½ j | mobile |
| 10 | FF-09 | « J'ai cuisiné cette recette » | FF-05 | 1 j | api, mobile, mesure |
| 11 | T-02 | Environnement de test déployé | — | 1 j | technique, devops |

---

## T-01 · Banc de tests d'acceptation du parcours frigo → suggestions

**Type :** tâche technique (prérequis de la Definition of Done).
**Pourquoi :** les exemples des tickets doivent devenir des tests exécutables avant le code (ATDD).

**Contraintes techniques**
- Tests fonctionnels API avec `ApiTestCase` (API Platform) sur une base PostgreSQL de test.
- Le service IA est remplacé par une réponse simulée : `AI_MOCK=true` côté service IA, ou un `MockHttpClient`
  injecté dans `AiClient` côté API.
- Données de test : un sportif, son profil (prise de masse), 5 recettes couvrant les cas faisable / presque faisable /
  incompatible (régime).

**Tâches techniques**
- [ ] Ajouter `api-platform/core` test pack et configurer `.env.test` (base `fitfridge_test`) — 1 h
- [ ] Créer une fixture « sportif + profil + 5 recettes + frigo vide » réutilisable — 2 h
- [ ] Brancher un `MockHttpClient` qui rend une détection fixe (poulet 300 g, riz 500 g, brocoli 200 g) — 1 h
- [ ] Ajouter l'étape PHPUnit fonctionnelle au job CI « API Symfony » (service `postgres`) — 2 h

---

## FF-01 · Photographier son frigo

> **En tant que** sportif qui rentre de séance, **je veux** prendre mon frigo en photo depuis l'application,
> **afin de** ne pas avoir à lister à la main ce que j'ai.

**État dans le dépôt :** existe (`apps/mobile/app/capture.tsx`, `POST /api/fridge/scan/photo`). À mettre en
conformité avec le prototype et les règles ci-dessous.

**Règles métier**
- Une photo à la fois ; plusieurs photos successives (frigo, puis placard) s'ajoutent dans la même validation.
- La photo n'est jamais conservée : elle est supprimée dès la fin de l'analyse, réussie ou non.

**Règles d'écran**
- Depuis l'onglet Frigo, bouton principal « Prendre mon frigo en photo » ; lien secondaire « Choisir une photo ».
- Si l'accès à l'appareil photo est refusé : message « Autorisez l'accès dans les réglages du téléphone pour
  continuer. » et aucun autre bouton bloquant.

**Contraintes techniques**
- Image compressée côté mobile (qualité 0,6) ; 8 Mo maximum côté API (réponse 400 au-delà).
- Réponse 202 immédiate avec l'identifiant de l'analyse ; le traitement se fait dans le worker.

**Exemples**
```gherkin
Règle: la photo n'est jamais conservée
  Exemple: analyse réussie
    Étant donné un sportif connecté
    Quand il envoie une photo de son frigo
    Et que l'analyse se termine
    Alors la photo n'existe plus sur le serveur

  Exemple: photo trop lourde
    Quand il envoie une photo de 9 Mo
    Alors l'envoi est refusé avec le message « Fichier trop volumineux (8 Mo maximum). »
```

**Tâches techniques**
- [ ] Test fonctionnel : suppression du fichier temporaire après analyse réussie et échouée — 1 h
- [ ] Renommer le bouton et ajouter le lien secondaire selon le prototype (écran 1) — 1 h
- [ ] Permettre l'enchaînement « Ajouter une autre photo » avant la validation (cumul des détections) — 2 h

**Prototype :** écran « 1. Frigo » et « 2. Photo ».

---

## FF-02 · Suivre l'analyse

> **En tant que** sportif, **je veux** voir où en est l'analyse de ma photo et pouvoir réessayer si elle échoue,
> **afin de** ne pas rester bloqué devant un écran qui charge.

**État dans le dépôt :** interrogation de `GET /api/ai-jobs/{id}` existante (`api.waitForJob`) ; pas de
délai maximal visible, pas de bouton « Réessayer ».

**Règles métier**
- Une analyse est *En attente*, *Terminée* ou *Échouée* ; elle ne revient jamais en arrière.
- Une analyse terminée sans aucun aliment reconnu n'est pas une erreur : elle propose la saisie manuelle.

**Règles d'écran**
- Pendant l'attente : « Analyse de votre frigo… » avec une animation ; pas de pourcentage inventé.
- Au-delà de 30 secondes : texte « C'est plus long que d'habitude » sous l'animation.
- En cas d'échec ou au-delà de 60 secondes : « L'analyse n'a pas abouti. » + boutons « Réessayer » et « Saisir à la main ».
- Aucun aliment reconnu : « Aucun aliment reconnu sur cette photo. » + « Reprendre une photo » / « Saisir à la main ».

**Contraintes techniques**
- Interrogation toutes les 1,5 s, arrêt à 60 s côté client.
- Le message d'erreur technique du service IA n'est jamais affiché au sportif (il est journalisé).

**Exemples**
```gherkin
Règle: une analyse échouée propose une sortie
  Exemple: le service IA ne répond pas
    Étant donné une analyse en attente
    Quand le service IA renvoie une erreur
    Alors l'analyse est « Échouée »
    Et le sportif voit « L'analyse n'a pas abouti. » avec « Réessayer » et « Saisir à la main »

  Exemple: frigo vide
    Quand l'analyse se termine sans aliment reconnu
    Alors le sportif voit « Aucun aliment reconnu sur cette photo. »
```

**Tâches techniques**
- [ ] Ajouter un délai maximal de 60 s à `waitForJob` dans `packages/api-client` (paramètre, test unitaire) — 1 h
- [ ] Écran d'attente : états 0–30 s, 30–60 s, échec, vide (composants `Loading`, `ErrorText`) — 3 h
- [ ] Test fonctionnel : statut `failed` quand le client HTTP simulé renvoie 500 — 1 h

**Prototype :** écran « 3. Analyse » (bouton « simuler un échec »).

---

## FF-03 · Valider la détection

> **En tant que** sportif, **je veux** garder, corriger la quantité ou retirer chaque aliment détecté avant
> l'ajout, **afin que** mon frigo virtuel corresponde à mon vrai frigo.

**État dans le dépôt :** on peut garder ou retirer un aliment (`keep`) ; la quantité n'est pas modifiable.

**Règles métier**
- Rien n'est ajouté au frigo sans validation explicite du sportif.
- Un aliment non rattaché à un ingrédient de référence est ajouté avec son libellé ; il ne compte pas dans les suggestions (pas de valeurs nutritionnelles).
- Un aliment déjà présent dans le frigo (même ingrédient) est **ajouté** comme une nouvelle ligne : les quantités se cumulent dans les suggestions.

**Règles d'écran**
- Une ligne par aliment : case cochée par défaut, nom, quantité en grammes modifiable (pas de 50 g, saisie libre possible).
- Un aliment non reconnu dans le référentiel porte la mention « non reconnu » en gris.
- Bouton « Ajouter N aliments au frigo » : N se met à jour quand on décoche ; désactivé à 0.

**Contraintes techniques**
- Ajout en une seule requête si possible (sinon N requêtes `POST /api/fridge_items` séquentielles, comme aujourd'hui).
- Quantité : nombre > 0 et ≤ 10 000 g ; validation côté API (`Assert\Range`).

**Exemples**
```gherkin
Règle: rien n'est ajouté sans validation
  Exemple: le sportif décoche un aliment
    Étant donné une détection « poulet 300 g, riz 500 g, brocoli 200 g »
    Quand le sportif décoche « brocoli » et corrige « riz » à 250 g
    Et qu'il valide
    Alors son frigo contient « poulet 300 g » et « riz 250 g »
    Et ne contient pas de brocoli

  Exemple: quantité invalide
    Quand le sportif saisit 0 g pour « poulet »
    Alors le bouton d'ajout indique que la quantité doit être supérieure à 0
```

**Tâches techniques**
- [ ] Champ quantité éditable par ligne dans `capture.tsx` (+ boutons −50 / +50) — 2 h
- [ ] Compteur dynamique du bouton et état désactivé — 1 h
- [ ] Contrainte `Range` sur `FridgeItem::quantityGrams` + test — 1 h

**Prototype :** écran « 4. Validation ».

---

## FF-04 · Indiquer la péremption

> **En tant que** sportif, **je veux** indiquer en un geste quand un aliment détecté périme, **afin que** les
> suggestions utilisent d'abord ce qui va périmer.

**État dans le dépôt :** manquant — la validation n'envoie pas `expiresAt`.

**Règles métier**
- La date de péremption est facultative.
- Un aliment est « bientôt périmé » si sa date est dans 3 jours ou moins (déjà utilisé par le score de correspondance).
- Une date dans le passé est refusée.

**Règles d'écran**
- Sur chaque ligne de validation, puces « Aujourd'hui », « 3 j », « 1 sem. », « Autre date » ; aucune sélectionnée par défaut.
- Un aliment bientôt périmé porte une pastille orange « bientôt périmé » dans le frigo.

**Contraintes techniques**
- `expiresAt` envoyé en date locale du téléphone (pas d'heure).
- Contrainte API : `expiresAt` ≥ date du jour, sinon 422.

**Exemples**
```gherkin
Règle: un aliment qui périme dans 3 jours ou moins est bientôt périmé
  Exemple: péremption dans 3 jours
    Quand le sportif choisit « 3 j » pour « poulet »
    Alors « poulet » apparaît « bientôt périmé » dans son frigo

  Exemple: péremption dans une semaine
    Quand le sportif choisit « 1 sem. » pour « riz »
    Alors « riz » n'est pas marqué « bientôt périmé »
```

**Tâches techniques**
- [ ] Puces de date sur la ligne de validation, envoi de `expiresAt` — 2 h
- [ ] Contrainte « pas dans le passé » sur `FridgeItem::expiresAt` + test — 1 h
- [ ] Pastille « bientôt périmé » dans la liste du frigo (mobile et web) — 1 h

**Prototype :** écran « 4. Validation » (puces de date).

---

## FF-05 · Faisables d'abord

> **En tant que** sportif pressé, **je veux** voir d'abord les recettes faisables avec ce que j'ai, puis celles où
> il manque 1 ou 2 ingrédients, **afin de** choisir un plat en moins de 2 minutes.

**État dans le dépôt :** `GET /api/fridge/suggestions` renvoie une liste unique triée par score, avec les manquants.

**Règles métier**
- **Faisable maintenant** : couverture de 100 %.
- **Presque faisable** : 1 ou 2 ingrédients manquants.
- Au-delà de 2 manquants, la recette n'est pas proposée dans « Que puis-je cuisiner ? ».
- Une recette incompatible avec le régime ou les allergies n'est jamais proposée (règle existante).
- Dans chaque groupe, tri par score de correspondance décroissant.

**Règles d'écran**
- Deux sections : « Faisable maintenant » puis « Il manque 1 ou 2 ingrédients ».
- Carte : titre, temps de préparation, kcal et protéines par portion, pastille « utilise vos aliments bientôt périmés » si c'est le cas.
- Aucune recette faisable ni presque faisable : « Rien de faisable pour l'instant. » + « Voir les recettes qui demandent le moins de courses ».

**Contraintes techniques**
- Le regroupement se fait côté API (champ `group: "ready" | "almost"`) pour que web et mobile affichent la même chose.
- Réponse en moins de 1 s pour 500 recettes publiques (score déjà calculé par le service IA en une requête).

**Exemples**
```gherkin
Règle: une recette faisable passe avant une recette presque faisable
  Exemple: frigo « poulet 300 g, riz 500 g, brocoli 200 g »
    Étant donné la recette « Bowl poulet riz brocoli » (poulet 150 g, riz 100 g, brocoli 100 g)
    Et la recette « Poulet curry » (poulet 150 g, riz 100 g, lait de coco 200 ml)
    Et la recette « Lasagnes » (5 ingrédients absents)
    Quand le sportif ouvre « Que puis-je cuisiner ? »
    Alors « Bowl poulet riz brocoli » est dans « Faisable maintenant »
    Et « Poulet curry » est dans « Il manque 1 ou 2 ingrédients »
    Et « Lasagnes » n'est pas proposée

Règle: les régimes sont respectés
  Exemple: sportif végétarien
    Étant donné un sportif végétarien
    Alors « Bowl poulet riz brocoli » n'est jamais proposée
```

**Tâches techniques**
- [ ] `RecipeSuggester` : calculer `group`, écarter > 2 manquants — 2 h
- [ ] Ajouter `group` au type `Suggestion` de `packages/shared-types` — 30 min
- [ ] Tests fonctionnels des 3 exemples (fixture T-01) — 2 h
- [ ] Affichage en deux sections sur mobile (`(tabs)/fridge.tsx`) et web (`fridge/page.tsx`) — 3 h

**Prototype :** écran « 5. Que puis-je cuisiner ? ».

---

## FF-06 · Filtrer post-entraînement / temps

> **En tant que** sportif qui sort de séance, **je veux** filtrer les suggestions sur « post-entraînement » et
> « 20 min ou moins », **afin de** manger dans l'heure qui suit ma séance.

**État dans le dépôt :** filtres `mealType` et `prepMinutes[lte]` disponibles sur `/api/recipes`, pas sur les suggestions.

**Règles métier**
- Les filtres réduisent la liste ; ils ne changent pas le score.
- « Post-entraînement » garde les recettes de type post-entraînement **et** déjeuner/dîner riches en protéines (≥ 25 g par portion).

**Règles d'écran**
- Puces au-dessus des suggestions : « Post-entraînement », « 20 min ou moins » ; cumulables.
- Les filtres choisis sont gardés jusqu'à la fermeture de l'application.

**Contraintes techniques**
- Paramètres `mealType` et `maxMinutes` sur `GET /api/fridge/suggestions`, appliqués avant l'appel au service IA.

**Exemples**
```gherkin
Règle: le filtre 20 min écarte les recettes longues
  Exemple:
    Étant donné « Bowl poulet riz brocoli » (15 min) et « Poulet rôti » (70 min), toutes deux faisables
    Quand le sportif active « 20 min ou moins »
    Alors seule « Bowl poulet riz brocoli » est proposée
```

**Tâches techniques**
- [ ] Paramètres `mealType`, `maxMinutes` dans `FridgeController::suggestions` et `RecipeSuggester` — 2 h
- [ ] Puces de filtre mobile + mémorisation en état local — 2 h
- [ ] Test fonctionnel du filtre de temps — 1 h

**Prototype :** écran « 5. Que puis-je cuisiner ? » (puces).

---

## FF-07 · Envoyer les manquants à la liste de courses

> **En tant que** sportif, **je veux** ajouter en un geste les ingrédients manquants d'une recette à ma liste de
> courses, **afin de** cuisiner ce plat demain au lieu de l'abandonner.

**État dans le dépôt :** manquant — les manquants sont affichés (« Il manque : … ») mais sans action ; la réponse
de l'API ne contient que `name` et `grams`, pas l'identifiant de l'ingrédient.

**Règles métier**
- Les manquants vont dans la **liste de courses en cours** : la plus récente non entièrement cochée ; s'il n'y en a pas, une liste « Courses » est créée.
- Un ingrédient déjà présent et non coché dans la liste voit sa quantité **augmentée**, il n'est pas ajouté en double.
- Le rayon de l'article est celui de l'ingrédient.

**Règles d'écran**
- Sur une carte « Il manque 1 ou 2 ingrédients » : bouton « Ajouter à ma liste ».
- Après l'ajout : bouton remplacé par « ✓ Dans votre liste » et message bref « 2 ingrédients ajoutés à Courses ».

**Contraintes techniques**
- Exposer `ingredientId` dans chaque manquant de la réponse des suggestions.
- Nouvelle route `POST /api/shopping/add-missing` (`recipeId`) : calcule les manquants côté serveur (pas de confiance au client), idempotente sur un même appel répété.

**Exemples**
```gherkin
Règle: pas de doublon dans la liste
  Exemple: l'ingrédient est déjà dans la liste
    Étant donné une liste « Courses » contenant « lait de coco 100 ml » non coché
    Et la suggestion « Poulet curry » à qui il manque « lait de coco 200 ml »
    Quand le sportif appuie sur « Ajouter à ma liste »
    Alors la liste contient une seule ligne « lait de coco 300 ml »

  Exemple: aucune liste en cours
    Étant donné un sportif sans liste de courses
    Quand il ajoute les manquants de « Poulet curry »
    Alors une liste « Courses » est créée avec « lait de coco 200 ml » au rayon épicerie
```

**Tâches techniques**
- [ ] Ajouter `ingredientId` aux manquants (`RecipeSuggester`, shared-types) — 1 h
- [ ] Service `MissingToShoppingList` + route `POST /api/shopping/add-missing` — 3 h
- [ ] Tests fonctionnels des deux exemples — 2 h
- [ ] Bouton et état « ✓ Dans votre liste » mobile et web, invalidation du cache `shoppingLists` — 2 h

**Prototype :** écran « 5 » (bouton) et « 6. Liste de courses ».

---

## FF-08 · Kcal et protéines face à l'objectif

> **En tant que** sportive en sèche, **je veux** voir les kcal et protéines d'une portion face à l'objectif de mon
> repas, **afin de** choisir un plat qui respecte mon objectif.

**État dans le dépôt :** kcal et protéines par portion affichées ; pas de comparaison avec l'objectif.

**Règles métier**
- Objectif d'un repas = objectif calorique journalier / 3 (même règle que le score de correspondance).
- Sans profil sportif rempli, pas de comparaison : seules les valeurs sont affichées.
- Valeurs indicatives : la mention « valeurs indicatives » est toujours présente.

**Règles d'écran**
- Sous les valeurs : jauge « 620 / 850 kcal pour ce repas » ; verte si ≤ 110 % de l'objectif, orange au-delà.
- Sans profil : lien « Renseignez votre profil pour comparer à votre objectif ».

**Exemples**
```gherkin
Règle: la jauge passe à l'orange au-delà de 110 % de l'objectif du repas
  Exemple:
    Étant donné une sportive dont l'objectif calorique est de 1 800 kcal
    Quand elle regarde une recette à 700 kcal par portion
    Alors la jauge indique « 700 / 600 kcal pour ce repas » en orange
```

**Tâches techniques**
- [ ] Composant jauge (mobile et web) alimenté par `/api/me/profile` — 3 h
- [ ] Mention « valeurs indicatives » et lien vers le profil — 30 min

**Prototype :** écran « 7. Recette ».

---

## FF-09 · « J'ai cuisiné cette recette »

> **En tant que** sportif, **je veux** indiquer « j'ai cuisiné cette recette » depuis une suggestion, **afin que**
> mon journal soit à jour — et que l'équipe mesure l'objectif de M1.

**État dans le dépôt :** l'ajout d'un repas consommé depuis une recette existe (`MealLogProcessor`) ; rien ne
dit s'il vient d'une suggestion.

**Règles métier**
- Le repas consommé reprend les macros de la recette × nombre de portions (règle existante).
- Un repas consommé indique s'il vient d'une suggestion (sert à la métrique de M1).
- Le retrait des ingrédients du frigo n'est **pas** dans M1 (R1).

**Règles d'écran**
- Sur la fiche recette ouverte depuis une suggestion : bouton « J'ai cuisiné cette recette », choix du nombre de portions (1 par défaut).
- Après validation : « Ajouté à votre journal » et retour aux suggestions.

**Contraintes techniques**
- Champ `fromSuggestion` (booléen, faux par défaut) sur `MealLog` + migration Doctrine.
- Indicateur de la métrique : requête SQL hebdomadaire « repas du soir `fromSuggestion` / repas du soir » par testeur (pas de tableau de bord en M1).

**Exemples**
```gherkin
Règle: un repas cuisiné depuis une suggestion est compté
  Exemple:
    Étant donné que le sportif a ouvert « Bowl poulet riz brocoli » depuis « Que puis-je cuisiner ? »
    Quand il appuie sur « J'ai cuisiné cette recette » pour 2 portions
    Alors son journal contient « Bowl poulet riz brocoli » avec les macros de 2 portions
    Et ce repas est marqué comme venant d'une suggestion
```

**Tâches techniques**
- [ ] Champ `fromSuggestion` + migration + groupe de sérialisation — 1 h
- [ ] Bouton et choix des portions sur la fiche recette (paramètre de navigation `from=suggestion`) — 2 h
- [ ] Test fonctionnel — 1 h
- [ ] Requête de mesure documentée dans `docs/gestion-projet/07-dev-deploy-feedback.md` — 30 min

**Prototype :** écran « 7. Recette ».

---

## T-02 · Environnement de test déployé

**Type :** tâche technique (prérequis de la recette par story).

**Tâches techniques**
- [ ] `compose.prod.yaml` : API (FrankenPHP), worker, service IA, Postgres, Redis sur le VPS, sous-domaine `test.` — 3 h
- [ ] Workflow GitHub Actions « déployer en test » après CI verte sur `main` — 2 h
- [ ] Build Expo de test (EAS, canal `preview`) distribué aux 10 testeurs — 2 h
- [ ] Sauvegarde quotidienne de la base de test — 1 h
