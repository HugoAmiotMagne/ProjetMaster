# 5. User story mapping et user stories

## Story map

Le parcours du sportif se lit de gauche à droite ; chaque ligne est une tranche livrable. M1 est le
*walking skeleton* : un parcours complet, mince, de la photo du frigo à l'assiette.

| Parcours → | Remplir son frigo | Choisir quoi cuisiner | Compléter ce qui manque | Cuisiner et suivre |
|---|---|---|---|---|
| **M1** (0.2.0) | US-01 Photographier son frigo · US-02 Suivre l'analyse · US-03 Valider la détection · US-04 Indiquer la péremption | US-05 Faisables d'abord · US-06 Filtrer post-entraînement / temps · US-08 Voir kcal et protéines face à l'objectif | US-07 Envoyer les manquants à la liste | US-09 « J'ai cuisiné cette recette » |
| R1 (0.3.0) | Dicter son frigo à la voix | Mettre en avant les bientôt périmés | — | Retirer automatiquement du frigo les ingrédients cuisinés · Notification de péremption |
| R2 (0.4.0) | Cocher en magasin = ajouté au frigo | — | Liste générée depuis le planning, triée par rayon · Scan code-barres et Nutri-Score | — |
| R3 (0.5.0) | — | Planifier ses repas de la semaine | — | Journal rempli depuis les recettes cuisinées · Tableau de bord des macros |

## User stories de M1 — qui / pourquoi / comment

Format : **En tant que** (qui) … **je veux** (comment / quoi) … **afin de** (pourquoi). Chaque story porte une
seule intention métier et remonte à une branche de l'[impact mapping](04-impact-mapping.md).

| Id | En tant que | Je veux | Afin de | Impact | Priorité |
|---|---|---|---|---|---|
| US-01 | sportif qui rentre de séance | prendre mon frigo en photo depuis l'application | ne pas avoir à lister à la main ce que j'ai | I1 | Must |
| US-02 | sportif | voir où en est l'analyse de ma photo et pouvoir réessayer si elle échoue | ne pas rester bloqué devant un écran qui charge | I1 | Must |
| US-03 | sportif | garder, corriger la quantité ou retirer chaque aliment détecté avant l'ajout | que mon frigo virtuel corresponde à mon vrai frigo | I2 | Must |
| US-04 | sportif | indiquer en un geste quand un aliment détecté périme | que les suggestions utilisent d'abord ce qui va périmer | I2 | Should |
| US-05 | sportif pressé | voir d'abord les recettes faisables avec ce que j'ai, puis celles où il manque 1 ou 2 ingrédients | choisir un plat en moins de 2 minutes | I3 | Must |
| US-06 | sportif qui sort de séance | filtrer les suggestions sur « post-entraînement » et « 20 min ou moins » | manger dans l'heure qui suit ma séance | I3 | Should |
| US-07 | sportif | ajouter en un geste les ingrédients manquants d'une recette à ma liste de courses | cuisiner ce plat demain au lieu de l'abandonner | I4 | Must |
| US-08 | sportive en sèche | voir les kcal et protéines d'une portion face à l'objectif de mon repas | choisir un plat qui respecte mon objectif | I5 | Should |
| US-09 | sportif | indiquer « j'ai cuisiné cette recette » depuis une suggestion | que mon journal soit à jour (et que l'équipe mesure l'objectif de M1) | Mesure | Must |

Critères d'acceptation, règles et tâches techniques : fiches détaillées dans [`06-backlog-m1.md`](06-backlog-m1.md).

## Definition of Ready

Une story entre dans la colonne « À faire » si :

- elle est rattachée à l'objectif mesurable de M1 ;
- ses règles métier et ses exemples sont écrits et validés (avec le sportif testeur) ;
- tous ses termes sont dans le [glossaire](../../glossaire.md) ;
- son écran est validé sur le [prototype](prototype/index.html) ;
- elle porte une seule intention métier ;
- ses tâches techniques font chacune quelques heures au plus.

## Definition of Done

- les tests d'acceptation (exemples de la fiche) passent ;
- l'écran est conforme au prototype, libellés compris ;
- intégrée sur `main`, CI verte (php-cs-fixer, PHPStan, PHPUnit, ruff, pytest, lint et typecheck front) ;
- déployée en environnement de test ;
- recettée par un humain sur l'environnement de test.
