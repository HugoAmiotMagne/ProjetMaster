# Glossaire métier — FitFridge

Vocabulaire employé par les sportifs (nos utilisateurs), les coachs qui les suivent et repris dans l'application.
Quand un terme correspond à une entité, un enum ou un champ du code, il est indiqué entre parenthèses.

> Règle d'équipe : un terme employé dans une user story, un ticket ou un libellé d'écran mais absent de ce
> glossaire est un défaut de l'atelier. On l'ajoute ici avant de développer.

## Le sportif et ses besoins

| Terme | Définition |
|-------|------------|
| Sportif | Personne qui pratique une activité physique régulière (musculation, course, sport collectif…) et adapte son alimentation à cette pratique. C'est l'utilisateur de FitFridge (`User`). |
| Coach | Personne qui accompagne un sportif (préparateur physique, coach de salle, diététicien). Hors application aujourd'hui : il reçoit les bilans par message. |
| Profil sportif | Données physiques et sportives d'un sportif servant à calculer ses besoins : sexe, taille, poids, niveau d'activité, objectif, régime, allergies (`SportProfile`). |
| Objectif | Ce que le sportif cherche à obtenir par son alimentation : *Prise de masse*, *Sèche*, *Maintien*, *Endurance* (`Goal`). |
| Prise de masse | Objectif de gain de muscle : apport calorique supérieur à la dépense (+10 %). |
| Sèche | Objectif de perte de gras en conservant le muscle : apport calorique inférieur à la dépense (−15 %). |
| Niveau d'activité | Quantité d'activité physique hebdomadaire, de *Sédentaire* à *Très actif* (`ActivityLevel`). |
| Métabolisme de base | Énergie dépensée au repos sur une journée, calculée par la formule de Mifflin-St Jeor (`bmr`). |
| Dépense énergétique | Énergie dépensée sur une journée en tenant compte de l'activité (« TDEE ») (`tdee`). |
| Objectif calorique | Nombre de kcal à consommer par jour pour atteindre l'objectif (`targetCalories`). |
| Macros | Les trois macronutriments suivis par le sportif : protéines, glucides, lipides, exprimés en grammes. |
| Objectif de macros | Grammes de protéines, glucides et lipides visés par jour (`targetProteinG`, `targetCarbsG`, `targetFatG`). |
| Régime | Contrainte alimentaire choisie : végétarien, vegan, sans gluten, sans lactose. Une recette incompatible n'est jamais suggérée. |
| Allergie | Aliment que le sportif ne doit pas consommer. Une recette qui en contient n'est jamais suggérée. |
| Consentement santé | Accord explicite du sportif pour que ses données physiques soient enregistrées (données de santé au sens du RGPD) (`healthDataConsent`). |
| Séance | Entraînement du sportif. Détermine les repas *pré-entraînement* et *post-entraînement*. |

## Le frigo

| Terme | Définition |
|-------|------------|
| Frigo | Ensemble des aliments que le sportif a chez lui : réfrigérateur, placards et congélateur confondus. Dans l'application : le frigo virtuel. |
| Aliment du frigo | Une ligne du frigo : ce que le sportif possède, avec une quantité et éventuellement une date de péremption (`FridgeItem`). |
| Ingrédient | Aliment de référence, avec ses valeurs nutritionnelles pour 100 g (table CIQUAL) et son rayon. Sert de pivot entre frigo, recettes et courses (`Ingredient`). |
| Alias | Autre nom sous lequel un ingrédient est reconnu (« blanc de poulet » pour « poulet ») (`Ingredient.aliases`). |
| Produit | Article du commerce identifié par son code-barres, avec marque, Nutri-Score, NOVA, allergènes (source : Open Food Facts) (`Product`). |
| Mode d'ajout | Façon dont un aliment est entré dans le frigo : saisie manuelle, photo, voix, code-barres, liste de courses (`AddedVia`). |
| Date de péremption | Date limite de consommation d'un aliment du frigo (`expiresAt`). |
| Bientôt périmé | Aliment dont la date de péremption est dans 3 jours ou moins. Il est mis en avant dans les suggestions. |
| Gaspillage | Aliment jeté parce qu'il a dépassé sa date de péremption sans être cuisiné. |
| Analyse | Traitement d'une photo du frigo ou d'un message vocal par l'IA pour en extraire des aliments ; *En attente*, *Terminée* ou *Échouée* (`AiJob`, `AiJobStatus`). |
| Détection | Liste des aliments que l'analyse a reconnus, avec une quantité estimée. Elle n'est qu'une proposition (`AiJob.items`). |
| Validation de la détection | Étape où le sportif garde, corrige ou retire les aliments détectés avant leur ajout au frigo. Rien n'est ajouté sans elle. |

## Les recettes

| Terme | Définition |
|-------|------------|
| Recette | Plat avec ses ingrédients en grammes, ses étapes, son temps de préparation et ses valeurs nutritionnelles par portion (`Recipe`). |
| Portion | Quantité de plat pour une personne ; les valeurs nutritionnelles d'une recette sont données par portion (`servings`). |
| Type de repas | Moment auquel la recette convient : petit-déjeuner, déjeuner, dîner, collation, pré-entraînement, post-entraînement (`MealType`). |
| Recette publique | Recette visible par tous les sportifs ; sinon seulement par son auteur (`isPublic`). |
| Favori | Recette mise de côté par un sportif (`Favorite`). |
| Note | Appréciation de 1 à 5 laissée par un sportif sur une recette, une seule par recette (`Rating`). |
| Suggestion | Recette proposée au sportif à partir de son frigo, avec son score et ses ingrédients manquants (« Que puis-je cuisiner ? »). |
| Recette faisable | Suggestion dont tous les ingrédients sont dans le frigo en quantité suffisante (couverture de 100 %). |
| Score de correspondance | Note de 0 à 1 qui classe les suggestions : couverture des ingrédients, adéquation calorique, rapidité, usage d'aliments bientôt périmés. |
| Couverture | Part des ingrédients d'une recette (au gramme près) déjà présents dans le frigo. |
| Ingrédient manquant | Ingrédient d'une suggestion absent du frigo ou en quantité insuffisante, avec les grammes qui manquent. |

## Courses, planning et suivi

| Terme | Définition |
|-------|------------|
| Liste de courses | Liste d'articles à acheter, regroupés par rayon (`ShoppingList`). |
| Article | Une ligne de la liste de courses : un ingrédient et une quantité (`ShoppingListItem`). |
| Rayon | Zone du magasin où se trouve un ingrédient (fruits et légumes, boucherie-poissonnerie, crèmerie…) (`Aisle`). |
| Cocher | Marquer un article comme acheté ; l'article est alors ajouté au frigo. |
| Planning | Repas prévus par le sportif sur ses jours à venir (`MealPlan`). |
| Repas planifié | Une recette prévue pour un jour et un type de repas, avec un nombre de portions (`MealPlan`). |
| Batch cooking | Préparer en une fois (souvent le dimanche) les repas de plusieurs jours. |
| Journal | Historique de ce que le sportif a réellement mangé (`MealLog`). |
| Repas consommé | Une entrée du journal : recette ou saisie libre, avec kcal et macros (`MealLog`). |
| Tableau de bord | Vue du jour et de la semaine : apports consommés face aux objectifs, aliments bientôt périmés. |
| Nutri-Score | Note nutritionnelle d'un produit, de A (meilleure) à E. |
| NOVA | Degré de transformation d'un produit, de 1 (brut) à 4 (ultra-transformé). |

## Même mot, contextes différents

| Terme | Contexte | Sens |
|-------|----------|------|
| Objectif | Profil sportif | Prise de masse, sèche, maintien, endurance. |
| Objectif | Gestion de projet | Résultat mesurable visé par un milestone (voir `docs/gestion-projet`). |
| Produit | Courses | Article du commerce scanné (code-barres). |
| Produit | Gestion de projet | L'application FitFridge elle-même. On dit « l'application » pour éviter la confusion. |
