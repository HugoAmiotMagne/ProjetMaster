# Gestion de projet — FitFridge

## 1. Présentation du projet

**FitFridge** est une application web et mobile de cuisine pour les sportifs. Le sportif prend son frigo en photo,
l'application reconnaît les aliments et lui propose des recettes qu'il peut cuisiner avec ce qu'il a. Les ingrédients
qui manquent vont dans sa liste de courses.

Stack : Next.js (web), Expo (mobile), Symfony + API Platform (API), FastAPI (service IA).

Le vocabulaire métier est dans le [glossaire](../../glossaire.md).

## 2. Event storming et user stories

Les deux sont en draw.io (à ouvrir sur [app.diagrams.net](https://app.diagrams.net)) :

- [`event-storming.drawio`](event-storming.drawio) : comment le sportif gère son alimentation aujourd'hui, sans
  l'application, avec les problèmes actuels en rose.
- [`user-stories.drawio`](user-stories.drawio) : problème → objectif → acteurs → impacts → user stories → exemples.

## 3. Roadmap

Problème prioritaire : **le sportif ne sait pas quoi cuisiner avec ce qu'il a**, alors il commande ou mange mal.
C'est le plus fréquent (à chaque repas) et les autres en dépendent.

| Étape | Objectif |
|---|---|
| **M1** | Savoir quoi cuisiner avec ce qu'on a |
| R1 | Ne plus jeter d'aliments périmés |
| R2 | Faire ses courses sans oubli |
| R3 | Suivre ses macros sans tout saisir |

## 4. Milestone M1

**Objectif :** 7 dîners sur 10 cuisinés à partir d'une recette proposée par l'application.

**Trello :** https://trello.com/b/yVskivkz/fitfridge-milestone-m1-que-puis-je-cuisiner

Colonnes : À faire → En cours → En test → Terminé. Une user story = un ticket.

## 5. Prototype

[`prototype/index.html`](prototype/index.html) : 4 écrans cliquables pour valider le parcours avec un sportif
avant de coder.

1. **Frigo** → « Prendre mon frigo en photo »
2. **Validation** des aliments détectés
3. **Que puis-je cuisiner ?** → « Ajouter à ma liste »
4. **Liste de courses**

## 6. Spike

Un spike est un petit test technique avant de développer.
Exemple : pour reconnaître les aliments sur la photo, on a comparé un LLM multimodal et YOLO. On garde le **LLM** :
pas de modèle à entraîner et il estime aussi les quantités.

## 7. Développement et déploiement

**Développement**
- Je prends un ticket « À faire » (2 en cours maximum).
- J'écris d'abord les tests à partir des exemples du ticket, puis le code.
- Une branche par ticket, pull request vers `main`, la CI (tests + lint) doit être verte.

**Déploiement**
- Après chaque fusion sur `main`, déploiement automatique sur un environnement de test (Docker sur le VPS).
- Le ticket passe « En test », puis « Terminé » une fois validé.
- À la fin du milestone : tag `v0.2.0` et mise en production.
