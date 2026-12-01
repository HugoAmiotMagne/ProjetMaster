# 3. Priorisation et roadmap

## Regroupement des points chauds en problèmes

| Problème | Points chauds | Énoncé |
|---|---|---|
| P1 | H8, H4 | Le sportif ne sait pas quoi cuisiner avec ce qu'il a, au moment où il a faim. |
| P2 | H10, H7 | Des aliments sont jetés parce qu'on oublie leur date de péremption. |
| P3 | H5, H6 | Les courses sont incomplètes et longues. |
| P4 | H9, H3 | Le suivi des macros demande trop de saisie et est abandonné. |
| P5 | H1, H2 | Les besoins et le plan du coach sont calculés ailleurs, à la main, et deviennent faux. |

## Grille de priorisation

Notes de 1 (faible) à 3 (fort). **Priorité = fréquence × douleur × lien avec l'objectif sportif.**
En cas d'égalité, on passe d'abord ce dont les autres problèmes dépendent.

| Problème | Fréquence | Douleur | Lien avec l'objectif sportif | Score | Dépendances | Rang |
|---|---|---|---|---|---|---|
| P1 Quoi cuisiner | 3 (chaque repas) | 3 (commande, repas raté) | 3 (repas post-séance) | **27** | Socle : il faut un frigo à jour | **1** |
| P2 Gaspillage | 2 (chaque semaine) | 3 (argent perdu) | 2 | **12** | Dépend du frigo de P1 | **2** |
| P3 Courses | 2 (1 à 2 fois par semaine) | 2 | 2 | **8** | Dépend des manquants (P1) | **3** |
| P4 Suivi des macros | 3 | 2 | 2 | **12** | Dépend des recettes cuisinées (P1) | **4** |
| P5 Besoins et coach | 1 (au changement d'objectif) | 2 | 2 | **4** | Indépendant | **5** |

P2 et P4 sont à égalité : P2 passe avant car il réutilise directement le frigo construit en M1, alors que P4 demande
aussi de fiabiliser le journal. P3 est placé avant P4 : il est moins douloureux mais beaucoup plus petit à livrer
une fois les manquants envoyés à la liste (M1).

## Roadmap par objectifs

Une roadmap de résultats, pas une liste de fonctionnalités datées. Chaque étape a une métrique ; une story qui
ne sert pas la métrique de son étape n'y entre pas.

| Étape | Version | Objectif | Métrique (cible) | Problème |
|---|---|---|---|---|
| **M1 — MVP** | 0.2.0 | Savoir quoi cuisiner ce soir avec ce qu'on a | Sur 10 sportifs testeurs pendant 2 semaines : **7 dîners post-séance sur 10** cuisinés à partir d'une suggestion. Médiane **< 2 min** entre la photo du frigo et la recette choisie. | P1 |
| R1 | 0.3.0 | Ne plus jeter | Aliments jetés par semaine (déclaratif, questionnaire hebdo) **divisés par 2** par rapport à la semaine 0. | P2 |
| R2 | 0.4.0 | Des courses sans oubli | **8 courses sur 10** sans article oublié ; temps en magasin déclaré en baisse. | P3 |
| R3 | 0.5.0 | Suivre ses macros sans saisie | **6 testeurs sur 10** tiennent leur journal 4 semaines d'affilée. | P4 |
| Plus tard | — | Un coach qui suit ses sportifs dans l'application | À cadrer avec des coachs (nouvelle discovery). | P5 |

### Ce qui existe déjà dans le dépôt

Le dépôt contient un premier socle (commit initial) : frigo, analyse photo et voix, suggestions avec score,
recettes, listes de courses, planning, journal, tableau de bord. Ce TP ne repart pas de zéro : il **remet le
socle face aux problèmes** et repère ce qui manque pour atteindre la métrique de M1. Exemples de manques repérés
en relisant le code à la lumière de l'event storming :

- la validation de la détection n'enregistre **aucune date de péremption** (point chaud H7 non traité) ;
- les ingrédients manquants sont **affichés** mais ne peuvent pas être **envoyés à la liste de courses** ;
- les suggestions ne distinguent pas « faisable maintenant » de « presque faisable » ;
- rien ne mesure la métrique de M1 (combien de recettes suggérées sont réellement cuisinées).
