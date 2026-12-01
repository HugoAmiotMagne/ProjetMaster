# 2. Process actuels — event storming

Comment un sportif gère aujourd'hui son alimentation, **sans FitFridge** : de la fixation de ses besoins jusqu'à
l'aliment jeté. Le temps s'écoule de gauche à droite ; chaque section est un moment de la semaine.

![Event storming des process actuels](event-storming/event-storming.png)

- Fichier éditable : [`event-storming/event-storming.drawio`](event-storming/event-storming.drawio) (ouvrir dans draw.io / diagrams.net)
- Version vectorielle : [`event-storming/event-storming.svg`](event-storming/event-storming.svg)
- Source : [`event-storming/generate.py`](event-storming/generate.py) régénère les deux fichiers.

## Légende

| Couleur | Sens |
|---|---|
| Saumon | Événement métier, au passé |
| Beige | Acteur qui le produit |
| Violet | Politique : « dès que… alors… » |
| Rose | Point chaud : problème actuel |

## Acteurs

| Acteur | Rôle aujourd'hui |
|---|---|
| Sportif | Fait tout seul : calculs, planning, courses, cuisine, suivi. |
| Coach | Envoie un plan alimentaire générique (PDF), reçoit des bilans en captures d'écran, ajuste. |
| Outils dispersés | Calculateurs en ligne, Notes du téléphone, papier, réseaux sociaux pour les recettes, appli de comptage de calories. |

## Le déroulé

1. **Fixer ses besoins** — le sportif choisit un objectif (prise de masse, sèche…), calcule ses besoins sur un site
   en ligne, note ses macros dans son téléphone ; le coach éventuel envoie un plan.
2. **Planifier la semaine** — recettes cherchées sur Instagram ou YouTube, repas notés, frigo « vérifié » de mémoire,
   liste de courses écrite.
3. **Faire les courses** — lecture des étiquettes produit par produit, oublis découverts en caisse, courses rangées
   sans noter de dates.
4. **Cuisiner au quotidien** — après la séance, il faut manger dans l'heure (politique). Le sportif ouvre le frigo…
   et ne sait pas quoi faire avec ce qu'il y a.
5. **Suivre sa nutrition** — pesée, saisie dans une appli de comptage, bilan au coach.
6. **Fin de vie des aliments** — l'aliment oublié périme, il est jeté, puis racheté.

« Et quand c'est fait, qui doit le savoir ? » : aujourd'hui **personne**. Les courses rangées ne mettent pas à jour
ce que le sportif sait de son frigo ; le repas cuisiné ne met pas à jour son suivi ; l'aliment périmé ne prévient
personne avant d'être jeté. Chaque information est ressaisie à la main, ou perdue.

## Points chauds

| Id | Section | Point chaud | Conséquence |
|---|---|---|---|
| H1 | Fixer ses besoins | Résultats différents selon les sites, refaits à chaque changement de poids | Objectif calorique faux ou périmé |
| H2 | Fixer ses besoins | Plan du coach générique, sans lien avec le frigo | Plan suivi quelques jours puis abandonné |
| H3 | Planifier | Recettes sans macros ou macros approximatives | Le sportif mange « au feeling » |
| H4 | Planifier | Frigo vérifié de mémoire | Doublons achetés, aliments oubliés au fond |
| H5 | Planifier | Liste de courses incomplète, non triée par rayon | Oublis, allers-retours dans le magasin |
| H6 | Courses | Comparaison des étiquettes longue | Choix au hasard ou temps perdu |
| H7 | Courses | Aucune date de péremption notée | Péremption découverte trop tard |
| H8 | Cuisiner | « Je ne sais pas quoi faire avec ça » | Commande livrée ou plat de pâtes, objectif sportif raté |
| H9 | Suivi | Saisie des repas trop longue | Suivi abandonné au bout de deux semaines |
| H10 | Fin de vie | Aliments jetés | Argent et protéines perdus |

## Cycles de vie lus sur le mur

```
Aliment :  acheté → rangé → (bientôt périmé) → cuisiné
                                     └──────→ périmé → jeté      ← ce qu'on veut éviter
Article :  noté sur la liste → acheté (coché) → rangé dans le frigo
Repas :    prévu → cuisiné → mangé → noté dans le suivi
```

Ces cycles donnent les règles de transition reprises dans les tickets (ex. : un article coché devient un aliment
du frigo ; un aliment bientôt périmé est mis en avant).
