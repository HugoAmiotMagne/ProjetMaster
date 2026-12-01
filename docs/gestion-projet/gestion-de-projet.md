# Gestion de projet — FitFridge

## 1. Présentation du projet

**FitFridge** est une application web et mobile de cuisine et de nutrition pour les sportifs.

Le constat de départ : un sportif fait attention à ce qu'il mange (calories, protéines), mais au quotidien il ne sait
pas toujours quoi cuisiner avec ce qu'il a dans son frigo. Il finit souvent par commander ou par manger « au plus
simple », ce qui l'éloigne de son objectif sportif.

L'application répond à ça :
- le sportif **prend son frigo en photo** et l'IA reconnaît les aliments ;
- il **vérifie la liste** détectée avant qu'elle soit ajoutée à son frigo virtuel ;
- l'application lui propose **les recettes qu'il peut cuisiner** avec ce qu'il a, adaptées à son objectif
  (prise de masse, sèche, maintien, endurance) ;
- les **ingrédients manquants** vont directement dans sa **liste de courses**.

**Stack technique :** Next.js (site web), Expo / React Native (application mobile), Symfony + API Platform (API),
FastAPI (service IA qui analyse les photos).

Le vocabulaire métier utilisé dans tout le projet (frigo, détection, suggestion, objectif…) est défini dans le
[glossaire](../../glossaire.md).

## 2. Event storming et user stories

Ces deux parties sont faites en **draw.io** (fichiers à ouvrir sur [app.diagrams.net](https://app.diagrams.net)).

### Event storming — [`event-storming.drawio`](event-storming.drawio)

Il décrit comment le sportif gère son alimentation **aujourd'hui, sans l'application**, dans l'ordre chronologique :
fixer ses besoins, planifier sa semaine, faire les courses, cuisiner, suivre sa nutrition, jeter les aliments
périmés.

Chaque post-it saumon est un événement, le beige indique qui le fait (sportif ou coach), et les post-its **roses**
sont les **points chauds** : les problèmes actuels. Par exemple : « on vérifie son frigo de mémoire », « je ne sais
pas quoi faire avec ce que j'ai », « des aliments sont jetés car périmés ».

C'est à partir de ces points chauds qu'on choisit quoi développer en priorité.

### User stories — [`user-stories.drawio`](user-stories.drawio)

Le diagramme se lit de gauche à droite :

**Problème → Objectif → Acteurs → Impacts → Fonctionnalités → User stories → Exemples**

- **Acteurs :** le sportif pressé qui rentre de séance, le sportif qui sort de séance, la sportive en sèche.
- **Fonctionnalités :** Frigo en photo, Que puis-je cuisiner ?, Recette et journal.
- **User stories :** écrites au format « En tant que… je veux… afin de… », avec une règle métier et deux critères
  d'acceptation.
- **Exemples :** chaque story a deux exemples « Étant donné que / Quand / Alors », qui serviront de tests.

## 3. Roadmap

Les points chauds de l'event storming ont été regroupés en problèmes, puis classés selon leur **fréquence**, la
**gêne** qu'ils causent et leur **lien avec l'objectif sportif**.

Le problème prioritaire est : **« le sportif ne sait pas quoi cuisiner avec ce qu'il a »**. C'est le plus fréquent
(il revient à chaque repas) et les autres fonctionnalités en dépendent : pour lutter contre le gaspillage ou
faire les courses, il faut d'abord un frigo à jour.

| Étape | Objectif | Pourquoi |
|---|---|---|
| **M1** | Savoir quoi cuisiner avec ce qu'on a | Problème le plus fréquent, socle des autres |
| R1 | Ne plus jeter d'aliments périmés | Réutilise le frigo de M1 (dates de péremption) |
| R2 | Faire ses courses sans oubli | Réutilise les ingrédients manquants de M1 |
| R3 | Suivre ses macros sans tout saisir | Réutilise les recettes cuisinées |

Chaque étape a un objectif mesurable plutôt qu'une liste de fonctionnalités : on sait ainsi quand elle est atteinte.

## 4. Milestone M1

**Objectif :** 7 dîners sur 10 cuisinés à partir d'une recette proposée par l'application, avec un choix fait en
moins de 2 minutes.

**Trello :** https://trello.com/invite/b/6b0ea6f60c76779d80939fac/ATTI134f557b0fc081b84d70579a4c10928f576D8082/fitfridge-milestone-m1-que-puis-je-cuisiner

Le milestone est découpé en tickets dans un tableau Trello avec 4 colonnes : **À faire → En cours → En test →
Terminé**. Une user story = un ticket. Chaque ticket contient la user story, une règle, un exemple et une
checklist de tâches techniques.

| Ticket | Story | Colonne |
|---|---|---|
| T-01 | Mettre en place les tests d'acceptation | Terminé |
| FF-01 | Photographier son frigo | Terminé |
| FF-02 | Suivre l'analyse | En test |
| FF-03 | Valider les aliments détectés | En cours |
| FF-05 | Voir les recettes faisables d'abord | En cours |
| FF-04 | Indiquer la date de péremption | À faire |
| FF-06 | Filtrer post-entraînement / 20 min | À faire |
| FF-07 | Ajouter les ingrédients manquants à la liste | À faire |
| FF-08 | Voir les calories face à mon objectif | À faire |
| FF-09 | « J'ai cuisiné cette recette » | À faire |
| T-02 | Déployer un environnement de test | À faire |

## 5. Prototype

[`prototype/index.html`](prototype/index.html) est un prototype cliquable (à ouvrir dans un navigateur). Il sert à
faire tester le parcours à un sportif **avant de coder** : on voit tout de suite si un écran n'est pas clair, et
c'est beaucoup moins cher à corriger qu'une fois développé. L'écran développé devra ensuite être identique au
prototype validé.

Il contient 4 écrans :

1. **Frigo** : ce que le sportif a chez lui, et le bouton « Prendre mon frigo en photo ».
2. **Validation** : la liste des aliments détectés sur la photo ; le sportif peut décocher un aliment, corriger
   une quantité et indiquer quand il périme.
3. **Que puis-je cuisiner ?** : les recettes « faisables maintenant », puis celles où il manque 1 ou 2
   ingrédients, avec le bouton « Ajouter à ma liste ».
4. **Liste de courses** : les ingrédients manquants ajoutés, rangés par rayon.

## 6. Spike

Un spike est un petit test technique, limité dans le temps, pour répondre à une question avant de développer.

**Exemple :** pour reconnaître les aliments sur la photo du frigo, deux solutions étaient possibles : un LLM
multimodal (une IA qui comprend les images) ou YOLO (un modèle de détection d'objets). On a gardé le **LLM**
parce qu'il n'y a pas de modèle à entraîner et qu'il sait aussi estimer les quantités. Cette décision est ensuite
notée dans les tickets concernés.

## 7. Développement et déploiement

### Développement

- Je prends un ticket dans « À faire » et je le passe dans « En cours » (2 tickets en cours maximum, pour finir
  avant de commencer autre chose).
- J'écris d'abord les **tests** à partir des exemples du ticket (ils échouent), puis j'écris le code jusqu'à ce
  qu'ils passent.
- Je travaille sur **une branche par ticket**, puis j'ouvre une pull request vers `main`.
- La **CI** (GitHub Actions) lance les tests et les vérifications de code à chaque pull request ; elle doit être
  verte pour fusionner.

### Déploiement

- Après chaque fusion sur `main`, l'application est **déployée automatiquement sur un environnement de test**
  (Docker sur le VPS).
- Le ticket passe dans « En test » : on vérifie qu'il fait bien ce que la user story demande.
- Une fois validé, il passe dans « Terminé ».
- À la fin du milestone, on crée la version `v0.2.0` et on la met en **production**.
