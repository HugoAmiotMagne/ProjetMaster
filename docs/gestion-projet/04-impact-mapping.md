# 4. Impact mapping — réponse au problème prioritaire

Problème traité : **P1 — le sportif ne sait pas quoi cuisiner avec ce qu'il a, au moment où il a faim.**

L'arbre se lit de gauche à droite : **pourquoi** (objectif mesurable) → **qui** (acteur) → **comment** (changement
de comportement attendu) → **quoi** (livrable). Chaque user story du milestone M1 remonte à une branche.

```mermaid
graph LR
    O["<b>POURQUOI</b><br/>7 dîners post-séance sur 10<br/>cuisinés à partir d'une suggestion<br/>choix en moins de 2 min"]

    A1["<b>QUI</b><br/>Lucas, sportif pressé<br/>rentre de séance à 20 h"]
    A2["<b>QUI</b><br/>Inès, sportive en sèche<br/>surveille ses calories"]
    A3["<b>QUI</b><br/>Coach<br/>(acteur indirect)"]

    I1["<b>COMMENT</b><br/>Sait ce qu'il a sans<br/>fouiller frigo et placards"]
    I2["<b>COMMENT</b><br/>Fait confiance à la liste<br/>détectée par l'IA"]
    I3["<b>COMMENT</b><br/>Choisit un plat faisable<br/>au lieu de commander"]
    I4["<b>COMMENT</b><br/>Complète un plat presque faisable<br/>au lieu d'abandonner"]
    I5["<b>COMMENT</b><br/>Choisit un plat qui respecte<br/>son objectif calorique"]
    I6["<b>COMMENT</b><br/>Voit que ses conseils<br/>sont appliqués"]

    L1["<b>QUOI</b><br/>Photo du frigo<br/>+ suivi de l'analyse"]
    L2["<b>QUOI</b><br/>Validation de la détection<br/>(corriger, retirer, date)"]
    L3["<b>QUOI</b><br/>Recettes faisables d'abord,<br/>filtre post-entraînement"]
    L4["<b>QUOI</b><br/>Manquants → liste de courses"]
    L5["<b>QUOI</b><br/>Kcal et protéines par portion<br/>face à l'objectif"]
    L6["<i>Hors M1</i><br/>Espace coach"]

    O --> A1 & A2 & A3
    A1 --> I1 & I2 & I3 & I4
    A2 --> I5
    A3 --> I6
    I1 --> L1
    I2 --> L2
    I3 --> L3
    I4 --> L4
    I5 --> L5
    I6 --> L6
```

## Personas

| Persona | Situation | Ce qui le bloque aujourd'hui |
|---|---|---|
| **Lucas**, 24 ans, musculation 4 fois par semaine, prise de masse | Rentre de séance vers 20 h, affamé, doit manger dans l'heure. Cuisine simple, budget étudiant. | Ouvre le frigo, voit des « trucs » mais pas de plat ; finit par commander ou faire des pâtes. |
| **Inès**, 31 ans, course à pied et renforcement, en sèche | Fait ses courses le samedi et du batch cooking le dimanche. Suivie par un coach. | Ne sait pas quelle recette tient dans son objectif calorique avec ce qu'il lui reste en fin de semaine. |
| **Le coach** (acteur indirect) | Suit une dizaine de sportifs par messages. | Ne voit pas ce que ses sportifs mangent vraiment. Pas dans le périmètre de M1. |

## Branches retenues pour M1

| Impact | Livrable | Stories (voir [05](05-user-stories.md)) |
|---|---|---|
| I1 Sait ce qu'il a sans fouiller | Photo du frigo + suivi de l'analyse | US-01, US-02 |
| I2 Fait confiance à la détection | Validation de la détection avec date de péremption | US-03, US-04 |
| I3 Choisit un plat faisable | Recettes faisables d'abord, filtre type de repas et temps | US-05, US-06 |
| I4 Complète au lieu d'abandonner | Manquants envoyés à la liste de courses | US-07 |
| I5 Respecte son objectif | Kcal et protéines par portion face à l'objectif du repas | US-08 |
| Mesure de l'objectif | « J'ai cuisiné cette recette » relié à la suggestion | US-09 |

Branche écartée : **I6 / espace coach** — aucune story de M1 ne la sert ; elle repasse en discovery (problème P5).
