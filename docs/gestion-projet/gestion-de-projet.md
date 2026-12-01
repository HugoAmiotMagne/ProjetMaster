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

Le vocabulaire métier utilisé dans tout le projet (frigo, détection, suggestion, objectif…) est défini dans le glossaire

## 2. Event storming et user stories

Ces deux parties sont faites en **draw.io** (cliquer sur le lien pour ouvrir le diagramme).

### Event storming

**Lien :** [Voir l'event storming](https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&title=event-storming.drawio&dark=auto#R%3Cmxfile%3E%3Cdiagram%20name%3D%22Event%20storming%20FitFridge%22%20id%3D%220%22%3E7V1rk9o4Fv01rsl%2B2C2%2FsM1HIOnsbk1muqanams%2Fqm0BSozlyHane3%2F96mHzsEhBmysVZkiqurEANZx7da6O7pXsBIvN62eGyvUXmuHc8d3s1Qk%2BOr7vxZHPf4mWN9UyjduGFSOZanJ3DU%2Fkf7h9Z9fakAxXbZtqqinNa1IeNqa0KHBaH7QhxuiPw5ctaZ4dNJRohQ8%2Bhmh4SlGOtZf9h2T1WrUmfrxr%2Fycmq3X3l71oqp55Rum3FaNN0f49xw8%2BTsV%2F9fQGdX21f7dao4z%2B2GsKPjnBglFaq0eb1wXOBbaHsD385Nnt52a4qM95Qxro72g7qeq3Do4av%2FLn5kta1E9tq9ddK9t5Cb9GOVkV%2FCLHS%2FFy1c0LypsO1X%2Fw6wfyipnontuX44UrSoqqfSlm%2FC%2FtfYj2M3%2FGdINr9sZfst5D3U%2FU237sLDRxW1xfD%2F3p7fASte6x2na8g4g%2FaFH6CWKhRcR8gdhjjgqyJBK1HEnoNogU2BJoQQiB2sQiaoH0M0QYFohJP0tpw6THWYEsiiEgiyxCFgrIFg2puF8JP0MN%2F%2FG9oTXJCC6sDU8XArfYIm4TgdtTQ16kr1VidBZNzUhNqDXUggACtcQiapEKBIWYIQjcXgiWD8VI5e%2Fd8E9gLSREEQR603PQk%2FMCnLWgIZa2mEX86sea1PipRKlo%2BMFnVbxtXW%2FyDmGS5wuaUyZ7Cj768zBZ8PaqZvQb3ntm5sZJsOjZxDtmhKeSsposB%2BEc6DhvgT2OcxgCoOy5dmH%2BlMzdWXgM5oUbu5OHHszBkaGhwf7781c%2BYxW4u%2BmacsLlDz5sUFXxIbAQX8RZBM4sSdfY%2BeQ7ievMor8NslESvtdGUx%2FCRkfmoH%2FxoeB36gd0LPjjHwvzbvbvcumVNrl0%2Fam4rhoxC2lEhKj4p%2BS%2FxCzEFXFl2Lz3jNHQNxPMcDhLYAGaaTZ3F8lxM0Vu3DfTUbP80dqhyWskArGbkeVStTEVmrkEyWmxnV0LE1WKvhheIiJfIt%2FgSppD3xusHhQrLKJ7F%2FhLSrJhkb6bYb%2FDnr4HYtCz9N9fit8mQWiA385SjNfNb19QyqgYCwWt1fiRwyVDkvNyMQLa9pb6yjU1x299M8Hw21kq9bqGw4KidG1qMMTTyMBgOEvTXvdgEMtYO33Xrs7g4oW%2BKd8X8%2BDHjw%2FGJrt9w8C4%2F1my%2BbrCe2uIlYK9aAM7UTHaCWaCryQ1ERWpS6RW0DZljbvAnYof35tfSC4B5Sj2eG3JyIqaiux9UwJF9ruIPyEQgxiCzPwbUPF%2F4BTXtVpaXmPGw8kuvH%2F4V1HVSE2H%2F0ubP5tnbEvBhz7EQDiWRrp2UtszSKVoaNNNvmizf4XKktFXskE1eRmYEDiDoXp2mYQgdrEs%2BUdAUH2NB8RQtkW7EYZScVuG68O04U6ODPP%2FAWspQMR0196nRB3QALgB8f2gZqDuSzfBXZKt0JCDYqMuN1RKETuaG2gcWBbdEAH690KG4uec7OkHkfxguJK6QqaceTeZsE%2BzkxAuVsuFgszKHKWImVsy7JsLKG5bVu8joK2%2BggOiLdtq3ABt%2FUqqPZndla2o1fRpylQy5EOJSlUQJMDx3d8on%2FpaWzkBIjHLchuCxD4KAqNSXkhWknzWZj7y1nCFTIzUrI02WH1FQXTobWBRyIAlERjmCixL9REwV0%2FZxS4EcQW2FbcB4lpsuUpkAAdK6%2FcvecQTEEe%2FS%2BtTEg7I029AWgtiT6a1WDFvl5za2SmjWaOS3%2Fy11rQ10AiwrK0hwvGvtFg5Xc5CJCj4Z2fKEO0CBynwNlj%2FJgoz%2F%2F6UUpl5ao21jc7bazPxuW%2B0JAYxmmWdPgLa6ks4INqyrbgN0NaMw57K5Jyctu4WQ1ptQRthDTFaxAQ2RUTWJNpZFwHisLvQPqULgIbDDQjt3XyVoWK1y9%2FZ0dBADj9CDT1r0kZmITK0W%2Bgou%2FLCTam2TuyVTJkKyX2TwITk8C6ZTyg2zw0gOCi8Ac38pFwcFXI9vMZsQ4pLvP798tlzExCvt6yfF9N58ukoEcUPkTt3z1rMUzstRARQtU8qS3pgElyJCdGSFGRXHLURVczM2dU7%2FbLGzcAU0vtLCTzfBTGYZR0%2BAprqSzQonrItrA3mUjuJYGdhA4qb7iL5lPyCcvUbUMmPORKU3%2B3NsyN%2FoTzddpk4gBxwFr4z483uv2XyTG2jJnI5FanQTEWVwLItGEcvOHXadGiM5CPfmc%2BdvVVAHp9V0RN5YbscnKwCVDLDH5qdGFBBABWuLQvuEXBYX75BcZhtSW2w9i%2BVBzp0C312FjaAqGxyl9G6EJgkJjx%2BcgNCeo5qsaWL0z%2F9RmRSSJaQZYQHA7GVXiWlTY2BI5aBGQSWVfUoBsEh0EEEMgRuICv9KHCXS6clriwvIoUgG7Am9%2FLuk5IYyN9voL67m%2BQItSAUQrsap3ILqCxz2aiqKDdlLU78s7VuATQcRljl%2FSSMIcUXLVZ7G0rRMxdlkpxkmfczbbZnQMjvo7amWDsKwpsEIBa655tP6l8gwrqBhPOcqI3Xa%2FycyX0NB3vf5bhI1ckE7ocUlXXDDNZ0a3YC4izL6tlMHkj8eG6thRgjLzsiy%2FGemdDXRtZ8W1pKgiGtaITK2uqJHUCUFd2ArO7O7BB%2BbnkZCYaPuoOox%2BTslhV0NAXx9htQ0DN1NI2zK0cim59WSdoR1jHINp7IdgoaQEl8RlXJe5WyrRMRbKXMI8u5tSLvErOssXWig5dEIJa556ZPajUggrqB3PSOoL5iw%2FFYswIQE90V88lpPpC%2F34Bi3vk7Q1%2FFklEXjLdni8qSPR4J0nV7tEm7C9eSaAYaFO0oxll3V5KzpAMuspm41wm%2FoiUujkEfyX8ttPrXZziXxyAd%2FIVjX6V96yMl0hodR%2Fj9ZEzPcSvasBS379oBonekrXL3OqpF6K%2B1jiSy2%2B9zHthdqB8b2GFyAqNzwdZX6AyC7Y0T7Dg8gdG5YOtrCwbB9scJdp9Gwv7yy1Aa0TqCBDsYJ9h9GhkMtnaykUmww3GC3aeRwWBrJ7CYBHsyTrD7NBL3p9FDaUTrCBLsaJxg92lkMNjaRmCTYMfjBLtPI4PB1jahmgQ7GSfYmqjxfCAe0XuChHukGlKTNYPh1nSNSbiTkapITdgMhltTNkbhHqmO9Fz3FErn4q3XGBsF%2FEa0pBdOoNhb6wkS7htRk8Ph1uuRTMJ9I3pyONx6uYVJuG9EUXpxAkUmWk%2BQcN%2BIphwOt56nMQn3xaqyEDf9CuYZqtbbVJyGfSL%2FmcI%2B6LTxFrFoGPT9jrRb80Aif7HEvALkp64Hg3y%2FI6PIX6w2rwB5r7vFYHdksjsQea2jflYYEPnpxcLzCpCPunPLLkVe68gk8hdr0CtAvk8Sg5HXOjKJ%2FMVi9AqQ7wfGJACKsNqxdZDIX6xLrwD5vqsORl7ryCTyF0vUK0C%2BHxg9LwIKsfqxKpDYX6xXrwD7fmgcjr3Wk1HsLxavV4C9pqbCKRDZ63vAILG%2FBSWreetg7LWejGJ%2FC1pWY%2BnEh%2BJ7bbsFJPbv3LTqDqp%2BVh3un3ymGt5XpdzlfParlNumn2xUmXaS8aIaZc89a9so%2Fyq1KCTPyargLTle1r3C7%2FAoFAtxR432Tn0Fbou%2BP5Soak8yGbYP2j9dfd%2FJli1a3aLShWi9c%2FPnEZc6Y%2BuCLZfyI0M%2B5Rv0qVla44aZ8pvt7eOhHeed%2ByiPOM4Ze%2BJtOc7EFBmFBh3nkeZE3tzH6TYebs%2BozA6PCvjkO4nrzCJndwylGW%2BbmKKpd24%2FPBb5Tu%2F1tOVtsSmaOmvr4GBvUxOfdI2abOtxfJ6UivOLUFo3ODflVjEEifFLRmm9P%2F1iqFx%2FoRkWr%2Fg%2F%3C%2Fdiagram%3E%3C%2Fmxfile%3E)

Il décrit comment le sportif gère son alimentation **aujourd'hui, sans l'application**, dans l'ordre chronologique :
fixer ses besoins, planifier sa semaine, faire les courses, cuisiner, suivre sa nutrition, jeter les aliments
périmés.

Chaque post-it saumon est un événement, le beige indique qui le fait (sportif ou coach), et les post-its **roses**
sont les **points chauds** : les problèmes actuels. Par exemple : « on vérifie son frigo de mémoire », « je ne sais
pas quoi faire avec ce que j'ai », « des aliments sont jetés car périmés ».

C'est à partir de ces points chauds qu'on choisit quoi développer en priorité.

### User stories

**Lien :** [Voir les user stories](https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&viewer-ui=classic&highlight=0000ff&edit=_blank&layers=1&nav=1&title=user-stories.drawio&dark=auto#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)

Le diagramme se lit de gauche à droite :

- **Acteurs :** le sportif pressé qui rentre de séance, le sportif qui sort de séance, la sportive en sèche.
- **Fonctionnalités :** Frigo en photo, Que puis-je cuisiner ?, Recette et journal.
- **User stories :** écrites au format « En tant que… je veux… afin de… », avec une règle métier et deux critères
  d'acceptation.
- **Exemples :** chaque story a deux exemples « Étant donné que / Quand / Alors », qui serviront de tests.

## 3. Roadmap

Les points chauds de l'event storming ont été regroupés en problèmes, puis classés selon leur **fréquence**, la
**gêne** qu'ils causent et leur **lien avec l'objectif sportif**.

### Problèmes classés du plus au moins important

Chaque problème est noté de 1 à 3 sur la fréquence, la gêne et le lien avec l'objectif sportif ; le score est le
produit des trois.

| Rang | Problème | Fréquence | Gêne | Lien objectif | Score |
|---|---|---|---|---|---|
| 1 | Le sportif ne sait pas quoi cuisiner avec ce qu'il a | 3 | 3 | 3 | **27** |
| 2 | Des aliments sont jetés car on oublie leur date de péremption | 2 | 3 | 2 | **12** |
| 3 | Les courses sont incomplètes et longues | 2 | 2 | 2 | **8** |
| 4 | Le suivi des macros demande trop de saisie | 3 | 2 | 2 | **12** |
| 5 | Les besoins et le plan du coach sont calculés à la main | 1 | 2 | 2 | **4** |

Le problème n° 1 passe en premier : il revient à chaque repas et les autres en dépendent (pour lutter contre le
gaspillage ou faire les courses, il faut d'abord un frigo à jour). Les n° 2 et 4 sont à égalité : le gaspillage
passe avant car il réutilise directement le frigo de M1. Le n° 3 passe avant le n° 4 malgré un score plus
bas, car il est très petit à livrer une fois que les ingrédients manquants partent dans la liste (M1).

### Roadmap

| Étape | Objectif | Pourquoi |
|---|---|---|
| **M1** | Savoir quoi cuisiner avec ce qu'on a | Problème le plus fréquent, socle des autres |
| R1 | Ne plus jeter d'aliments périmés | Réutilise le frigo de M1 (dates de péremption) |
| R2 | Faire ses courses sans oubli | Réutilise les ingrédients manquants de M1 |
| R3 | Suivre ses macros sans tout saisir | Réutilise les recettes cuisinées |
| Plus tard | Un espace coach | Problème le moins fréquent, à cadrer avec des coachs |

## 4. Milestone M1

**Objectif :** 7 dîners sur 10 cuisinés à partir d'une recette proposée par l'application, avec un choix fait en
moins de 2 minutes.

**Trello :** https://trello.com/invite/b/6b0ea6f60c76779d80939fac/ATTI134f557b0fc081b84d70579a4c10928f576D8082/fitfridge-milestone-m1-que-puis-je-cuisiner

Le milestone est découpé en tickets dans un tableau Trello avec 4 colonnes : **À faire → En cours → En test → Terminé**. Une user story = un ticket. Chaque ticket contient :
- la user story ;
- une règle métier et un exemple;
- une **règle d'écran** et le **lien vers l'écran du prototype** ;
- les **décisions techniques** prises pendant les spikes ;
- une checklist de **tâches techniques**

| Ticket | Story | Colonne |
|---|---|---|
| T-01 | Mettre en place les tests d'acceptation | Terminé |
| FF-01 | Photographier son frigo | Terminé |
| FF-02 | Valider les aliments détectés | En test |
| FF-03 | Voir les recettes faisables d'abord | En cours |
| FF-04 | Ajouter les ingrédients manquants à la liste | À faire |
| FF-05 | « J'ai cuisiné cette recette » | À faire |
| T-02 | Déployer un environnement de test | À faire |

## 5. Prototype

**Lien :** [Voir le prototype](https://claude.ai/artifact/EbFSqunQtJTiigTV4Eggss)

**index.html** est un prototype cliquable (à ouvrir dans un navigateur). Il sert à
faire tester le parcours à un sportif **avant de coder** : on voit tout de suite si un écran n'est pas clair, et
c'est beaucoup moins cher à corriger qu'une fois développé. L'écran développé devra ensuite être identique au
prototype validé.

Il contient 4 écrans :

1. **Frigo** : ce que le sportif a chez lui, et le bouton « Prendre mon frigo en photo ».
2. **Validation** : la liste des aliments détectés sur la photo ; le sportif peut décocher un aliment, corriger
   une quantité et indiquer quand il périme.
3. **Que puis-je cuisiner ?** : les recettes « faisables maintenant »
4. **Liste de courses** : les ingrédients manquants ajoutés

## 6. Spike

Un spike est un petit test technique, limité dans le temps, pour répondre à une question avant de développer.

**Exemple :** pour reconnaître les aliments sur la photo du frigo, deux solutions étaient possibles : un LLM
multimodal (une IA qui comprend les images) ou YOLO (un modèle de détection d'objets). On a gardé le **LLM**
parce qu'il n'y a pas de modèle à entraîner et qu'il sait aussi estimer les quantités. Cette décision est notée dans les
tickets concernés (FF-01 et FF-02) comme règle technique.

## 7. Développement et déploiement

### Développement

- Je prends un ticket dans « À faire » et je le passe dans « En cours » (2 tickets en cours maximum)
- J'écris d'abord les **tests** à partir des exemples du ticket (ils échouent), puis j'écris le code jusqu'à ce qu'ils passent
- Je travaille sur **une branche par ticket**, puis j'ouvre une pull request vers `main`.
- La **CI** (GitHub Actions) lance les tests et les vérifications de code à chaque pull request ; elle doit être
  verte pour fusionner.

### Déploiement

- Après chaque fusion sur `main`, l'application est **déployée automatiquement sur un environnement de test**
  (Docker sur le VPS).
- Le ticket passe dans « En test » : on vérifie qu'il fait bien ce que la user story demande.
- Une fois validé, il passe dans « Terminé ».
- À la fin du milestone, on crée la version `v0.2.0` et on la met en **production**.

## 8. Feedback client

- Chaque ticket « En test » est testé par un sportif sur l'environnement de test : il refait l'exemple du ticket
  et compare l'écran au prototype.
- S'il refuse, son retour devient un **bug** rattaché au ticket, avec un exemple qui le reproduit (et donc un test).
- À la fin du milestone, on vérifie l'**objectif** : combien de dîners ont été cuisinés à partir d'une recette
  proposée ? Si l'objectif n'est pas atteint, on retourne voir les sportifs pour comprendre pourquoi.

## 9. Observabilité et monitoring

- **Monitoring**: alertes si l'API ne répond plus, si le taux d'erreurs augmente, ou si
  trop d'analyses photo échouent.
- **Observabilité** : erreurs remontées avec leur contexte (Sentry) et logs qui permettent
  de suivre une photo de l'envoi jusqu'aux recettes proposées. Jamais de photo ni de donnée de santé dans les logs.
- **Mesure de l'objectif** : on compte les recettes cuisinées depuis une suggestion, pour suivre la métrique de M1.

Ce qu'on apprend ici (bugs, analyses qui échouent, objectif non atteint) repart dans le backlog : c'est le début
du cycle suivant.