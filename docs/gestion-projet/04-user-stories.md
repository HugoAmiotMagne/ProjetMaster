# 4. Impact mapping, story map et user stories

## Story map

Le parcours du sportif se lit de gauche à droite ; chaque ligne est une tranche livrable. M1 est le
*walking skeleton* : un parcours complet, mince, de la photo du frigo à l'assiette.

| Parcours → | Remplir son frigo | Choisir quoi cuisiner | Compléter ce qui manque | Cuisiner et suivre |
|---|---|---|---|---|
| **M1** (0.2.0) | US-01 Photographier son frigo · US-02 Suivre l'analyse · US-03 Valider la détection · US-04 Indiquer la péremption | US-05 Faisables d'abord · US-06 Filtrer post-entraînement / temps · US-08 Voir kcal et protéines face à l'objectif | US-07 Envoyer les manquants à la liste | US-09 « J'ai cuisiné cette recette » |
| R1 (0.3.0) | Dicter son frigo à la voix | Mettre en avant les bientôt périmés | — | Retirer automatiquement du frigo les ingrédients cuisinés · Notification de péremption |
| R2 (0.4.0) | Cocher en magasin = ajouté au frigo | — | Liste générée depuis le planning, triée par rayon · Scan code-barres et Nutri-Score | — |
| R3 (0.5.0) | — | Planifier ses repas de la semaine | — | Journal rempli depuis les recettes cuisinées · Tableau de bord des macros |

## Impact mapping et user stories de M1

**Diagramme : [`user-stories.drawio`](user-stories.drawio)** — à ouvrir dans draw.io / diagrams.net.

Il se lit de gauche à droite : **problème → objectif mesurable → acteur → impact (problème à résoudre) →
fonctionnalité → user story** (qui / pourquoi / comment, règle métier, critères d'acceptation) **→ exemples
« Étant donné que / Quand / Alors »**, qui deviennent les tests d'acceptation.

| Acteur | Impact | Fonctionnalité | Stories |
|---|---|---|---|
| Sportif pressé (Lucas) | Savoir ce qu'il a sans fouiller, faire confiance à la détection | Frigo en photo | US-01 à US-04 |
| Sportif qui sort de séance | Choisir un plat faisable (ou presque) au lieu de commander | Que puis-je cuisiner ? | US-05 à US-07 |
| Sportive en sèche (Inès) | Choisir un plat qui respecte son objectif, journal à jour | Recette et journal | US-08, US-09 |

Branche écartée : l'espace coach. Aucune story de M1 ne la sert ; elle repasse en discovery (problème P5).

Critères d'acceptation, règles et tâches techniques : fiches détaillées dans [`05-backlog-m1.md`](05-backlog-m1.md).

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
