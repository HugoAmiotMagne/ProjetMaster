# Gestion de projet FitFridge — de la discovery à la delivery

TP final du cours « Gestion de projet agile : de la discovery à la delivery » (David Robert).
Projet : **FitFridge** (ce dépôt), application web + mobile de cuisine et de nutrition pour sportifs.

> **Client.** Le client est fictif mais réaliste : des sportifs amateurs (musculation, course, sports collectifs)
> qui adaptent leur alimentation à leur pratique, parfois suivis par un coach. Les process et problèmes décrits
> viennent de mon expérience de sportif et d'échanges informels avec des pratiquants ; les chiffres des
> métriques sont des **cibles** à mesurer, pas des résultats.

## Parcours du TP

| # | Étape | Livrable | Fichier |
|---|-------|----------|---------|
| 1 | Langage partagé | Glossaire métier, chargé automatiquement dans le contexte de l'agent (`CLAUDE.md` → `@glossaire.md`) | [`glossaire.md`](../../glossaire.md) |
| 2 | Process actuels | Event storming de la vie du sportif **avant** l'application, avec les points chauds | [`02-process-actuels.md`](02-process-actuels.md) + [`event-storming.drawio`](event-storming.drawio) |
| 3 | Roadmap | Priorisation des problèmes, roadmap par objectifs mesurables | [`03-roadmap.md`](03-roadmap.md) |
| 4 | Réponse aux problèmes | Impact mapping + user stories (qui / pourquoi / comment) + exemples, story map, DoR / DoD | [`04-user-stories.md`](04-user-stories.md) + [`user-stories.drawio`](user-stories.drawio) |
| 5 | Backlog | Tickets du milestone M1 dans Trello : règles métier, règles d'écran, contraintes techniques, exemples, tâches techniques | [`05-backlog-m1.md`](05-backlog-m1.md) + [Trello](https://trello.com/b/yVskivkz/fitfridge-milestone-m1-que-puis-je-cuisiner) |
| 6 | Le pont | Spikes techniques et prototype cliquable | [`06-spikes-prototype.md`](06-spikes-prototype.md), [`prototype/`](prototype/index.html) |
| 7 | Suite | Développement, déploiement, feedback, monitoring (théorique) | [`07-dev-deploy-feedback.md`](07-dev-deploy-feedback.md) |

## La boucle en une phrase

Le sportif ne sait pas quoi cuisiner avec ce qu'il a (point chaud n° 1) → objectif M1 : 7 dîners post-séance
sur 10 cuisinés à partir d'une suggestion → livrable : photo du frigo, validation, recettes faisables d'abord,
manquants envoyés à la liste de courses → 9 tickets avec règles et exemples → prototype validé → développement
en ATDD, déploiement en test, recette par story → mesure en production qui alimente la discovery suivante.
