# Gestion de projet — FitFridge

## 1. Présentation du projet

**FitFridge** est une application web et mobile de cuisine et de nutrition pour les sportifs.

Le sportif prend son frigo en photo, l'application reconnaît les aliments et lui propose les recettes qu'il peut
cuisiner avec ce qu'il a, adaptées à son objectif (prise de masse, sèche, maintien, endurance). Les ingrédients qui
manquent vont directement dans sa liste de courses. L'application calcule aussi ses besoins (calories, protéines,
glucides, lipides) et suit ce qu'il mange.

| Élément | Technologie |
|---|---|
| Site web | Next.js |
| Application mobile | Expo (React Native) |
| API | Symfony 7 + API Platform, PostgreSQL, Redis |
| Service IA | FastAPI (reconnaissance des aliments sur photo et à la voix) |

**Client :** des sportifs amateurs (musculation, course, sports collectifs), parfois suivis par un coach. Le client
est fictif ; les chiffres des métriques sont des cibles à mesurer.

Le vocabulaire métier est défini dans le [glossaire](../../glossaire.md).

## 2. Process actuels et user stories (draw.io)

Les deux diagrammes sont au format draw.io (à ouvrir sur [app.diagrams.net](https://app.diagrams.net)) :

| Diagramme | Fichier | Contenu |
|---|---|---|
| Event storming | [`event-storming.drawio`](event-storming.drawio) | Comment le sportif gère son alimentation **aujourd'hui, sans l'application** : fixer ses besoins, planifier la semaine, faire les courses, cuisiner, suivre sa nutrition, jeter les aliments périmés. Les points chauds (en rose) sont les problèmes actuels. |
| User stories | [`user-stories.drawio`](user-stories.drawio) | Problème → objectif → acteurs → impacts → fonctionnalités → user stories (règle métier, critères d'acceptation) → exemples « Étant donné que / Quand / Alors ». |

## 3. Roadmap

### Priorisation des problèmes

Les points chauds de l'event storming sont regroupés en 5 problèmes, notés de 1 à 3 :
**priorité = fréquence × douleur × lien avec l'objectif sportif**.

| Rang | Problème | Fréquence | Douleur | Lien objectif | Score |
|---|---|---|---|---|---|
| 1 | **P1** Le sportif ne sait pas quoi cuisiner avec ce qu'il a | 3 | 3 | 3 | **27** |
| 2 | **P2** Des aliments sont jetés car on oublie leur date de péremption | 2 | 3 | 2 | **12** |
| 3 | **P3** Les courses sont incomplètes et longues | 2 | 2 | 2 | **8** |
| 4 | **P4** Le suivi des macros demande trop de saisie | 3 | 2 | 2 | **12** |
| 5 | **P5** Les besoins et le plan du coach sont calculés à la main | 1 | 2 | 2 | **4** |

P1 passe en premier : c'est le problème le plus fréquent (à chaque repas) et il sert de socle aux autres (il faut un
frigo à jour). P3 passe avant P4 car il est petit à livrer une fois les manquants envoyés à la liste (M1).

### Roadmap par objectifs

| Étape | Version | Objectif | Métrique (cible) |
|---|---|---|---|
| **M1** | 0.2.0 | Savoir quoi cuisiner ce soir avec ce qu'on a | 7 dîners post-séance sur 10 cuisinés à partir d'une suggestion ; choix en moins de 2 min |
| R1 | 0.3.0 | Ne plus jeter | Aliments jetés par semaine divisés par 2 |
| R2 | 0.4.0 | Des courses sans oubli | 8 courses sur 10 sans article oublié |
| R3 | 0.5.0 | Suivre ses macros sans saisie | 6 testeurs sur 10 tiennent leur journal 4 semaines |
| Plus tard | — | Un espace coach | À cadrer avec des coachs |

## 4. Milestone M1

**Milestone M1 · version 0.2.0 — « Que puis-je cuisiner ? »**
**Objectif :** 7 dîners post-séance sur 10 cuisinés à partir d'une suggestion, avec un choix en moins de 2 minutes.

**Tableau Trello :** https://trello.com/b/yVskivkz/fitfridge-milestone-m1-que-puis-je-cuisiner

Une story = un ticket. Chaque carte contient la user story, les règles métier, les règles d'écran, les contraintes
techniques, les exemples (tests d'acceptation) et une checklist de tâches techniques (½ journée maximum chacune).

| Ticket | Story | Estimation | Colonne |
|---|---|---|---|
| T-01 | Banc de tests d'acceptation (technique) | 1 j | Terminé |
| FF-01 | Photographier son frigo | ½ j | Terminé |
| FF-02 | Suivre l'analyse | ½ j | En test |
| FF-03 | Valider la détection | 1 j | En cours |
| FF-05 | Voir les recettes faisables d'abord | 1 j | En cours |
| FF-04 | Indiquer la date de péremption | ½ j | À faire |
| FF-06 | Filtrer post-entraînement / 20 min | ½ j | À faire |
| FF-07 | Envoyer les manquants à la liste de courses | 1 j | À faire |
| FF-08 | Kcal et protéines face à l'objectif du repas | ½ j | À faire |
| FF-09 | « J'ai cuisiné cette recette » | 1 j | À faire |
| T-02 | Environnement de test déployé (technique) | 1 j | À faire |

## 5. Prototype

Fichier : [`prototype/index.html`](prototype/index.html), à ouvrir dans un navigateur. Il permet de faire valider
les écrans par des sportifs avant de coder ; l'écran développé devra être identique au prototype validé.

| Écran | Ce qu'on fait valider |
|---|---|
| 1. Frigo | Le contenu du frigo, le bouton « Prendre mon frigo en photo », la pastille « bientôt périmé » |
| 2. Validation | Décocher un aliment, corriger une quantité, choisir une date de péremption |
| 3. Que puis-je cuisiner ? | Les sections « Faisable maintenant » / « Il manque 1 ou 2 ingrédients », les filtres, « Ajouter à ma liste » |
| 4. Liste de courses | Les ingrédients manquants arrivent au bon rayon, sans doublon |

## 6. Spikes

Un spike est un petit test technique, limité dans le temps, qui répond à une question avant de développer.

| Spike | Question | Décision |
|---|---|---|
| SP-01 | Reconnaître les aliments : LLM multimodal ou YOLO ? | LLM multimodal : pas de modèle à entraîner, estime aussi les quantités. |
| SP-02 | Les suggestions répondent-elles en moins d'1 s pour 500 recettes ? | À mesurer ; sinon pré-filtrer les recettes en SQL. |
| SP-03 | Calculer les manquants côté client ou serveur ? | Côté serveur : le frigo peut avoir changé entre l'affichage et le clic. |

## 7. Développement et déploiement

### Développement

1. Je prends le premier ticket « À faire » dont les dépendances sont terminées, avec 2 tickets en cours au maximum.
2. Je vérifie que le ticket est prêt : règles et exemples écrits, écran validé sur le prototype.
3. J'écris d'abord les exemples du ticket en tests d'acceptation (PHPUnit / pytest) : ils échouent. J'écris ensuite
   le code jusqu'à ce qu'ils passent (ATDD).
4. Je travaille sur une branche courte par ticket, en petits commits, avec une pull request vers `main` rapidement.
5. La CI GitHub Actions vérifie le code à chaque pull request : php-cs-fixer, PHPStan, PHPUnit, ruff, pytest, ESLint
   et TypeScript. Une CI rouge se corrige avant de fusionner.
6. La relecture porte sur le métier : l'écran est-il identique au prototype, chaque règle a-t-elle un test ?
7. Une question métier qui apparaît pendant le développement est tranchée avec le sportif, puis ajoutée au ticket
   comme règle et exemple.

### Déploiement

1. **Environnement de test** : après chaque fusion sur `main` avec CI verte, GitHub Actions construit les images
   Docker (API, worker, service IA) et les déploie sur le VPS (`test.`), puis lance les migrations.
2. **Mobile** : build Expo EAS distribué aux sportifs testeurs ; les mises à jour passent par EAS Update.
3. **Web** : le site Next.js est déployé à côté de l'API.
4. Les tickets déployés passent dans la colonne « En test », puis « Terminé » une fois validés.
5. **Production** : quand le milestone est validé, tag Git `v0.2.0`, sauvegarde de la base, puis déploiement.
6. Les secrets (clés, mots de passe) sont dans les secrets GitHub et le `.env` du serveur, jamais dans le dépôt.
