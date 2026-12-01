# 7. Étapes suivantes : développement, déploiement, feedback, monitoring

Étapes théoriques, décrites pour fermer la boucle discovery → delivery → discovery. Rien ici n'est encore en place
au-delà de ce que contient déjà le dépôt (CI GitHub Actions, Docker Compose).

## Développement

**Ce que je fais :**

1. Je tire le premier ticket « À faire » dont les dépendances sont faites (ordre du kanban), **2 tickets en cours au maximum**.
2. Je vérifie la Definition of Ready : règles et exemples écrits, termes au glossaire, écran validé sur le prototype.
3. **ATDD** : j'écris d'abord les exemples Gherkin de la fiche en tests d'acceptation (`ApiTestCase` côté API,
   `pytest` côté service IA). Ils échouent (rouge). J'écris le code jusqu'à ce qu'ils passent (vert), rien de plus.
4. Je développe sur une branche courte (`ff-05-faisables-dabord`), en petits commits qui compilent et passent les
   tests ; PR vers `main` dans la journée ou le lendemain, pas de branche de trois semaines.
5. La CI vérifie ce qui n'a pas à être débattu en revue : php-cs-fixer, PHPStan, PHPUnit, ruff, pytest, ESLint,
   typecheck TypeScript. Une CI rouge se corrige, elle ne se contourne pas.
6. La revue humaine (ou la relecture de ce que produit l'agent) porte sur le métier : l'écran est-il identique au
   prototype ? les règles de la fiche sont-elles toutes couvertes par un test ?
7. Avec un agent IA : `CLAUDE.md` charge le glossaire ; je lui donne la fiche du ticket complète. Plus la fiche est
   précise, moins il dérive.
8. Toute question métier qui surgit en développement (« et si l'aliment n'a pas de quantité ? ») est un trou de la
   discovery : je la note sur le ticket, je la tranche avec le sportif, j'ajoute une règle et un exemple.

## Déploiement

**Ce que je fais :**

1. **Environnement de test** (ticket T-02) : à chaque fusion sur `main` avec CI verte, un workflow GitHub Actions
   construit les images (API FrankenPHP, worker, service IA) et les déploie sur le VPS sous `test.fitfridge.fr`
   (Docker Compose, Postgres et Redis), puis lance les migrations Doctrine.
2. **Mobile** : build Expo EAS sur le canal `preview`, distribué aux 10 sportifs testeurs (TestFlight / lien
   Android) ; mises à jour JS par EAS Update sans repasser par les stores.
3. **Web** : site Next.js déployé à côté de l'API (conteneur Node) ou sur Vercel.
4. Les tickets de l'itération passent « En test ».
5. **Production** : quand toutes les stories du milestone sont validées, étiquette Git `v0.2.0`, déploiement
   production par le même workflow (approbation manuelle), sauvegarde de la base avant migration.
6. Secrets (`APP_SECRET`, `JWT_PASSPHRASE`, `AI_INTERNAL_TOKEN`, clé Anthropic) dans les secrets GitHub et le
   `.env` du serveur, jamais dans le dépôt ; `AI_MOCK=false` uniquement en test et en production.

## Feedback client

**Ce que je fais :**

1. **Recette par story** sur l'environnement de test : un sportif testeur rejoue les exemples de la fiche et compare
   l'écran au prototype.
2. Refus → **bug rattaché à sa story**, écrit sous forme d'exemple qui le reproduit ; il devient un test rouge avant
   la correction, et ne peut plus revenir sans faire échouer un test.
3. Validé → la story passe « Intégré » puis « Fait ».
4. **Revue de milestone** : on ne montre pas des tickets fermés, on regarde la métrique.
   - Requête hebdomadaire de la métrique de M1 (grâce à FF-09) :
     ```sql
     SELECT user_id,
            COUNT(*) FILTER (WHERE from_suggestion) * 1.0 / COUNT(*) AS part_suggestion
     FROM meal_log
     WHERE EXTRACT(HOUR FROM eaten_at) BETWEEN 18 AND 23
       AND eaten_at >= now() - interval '7 days'
     GROUP BY user_id;
     ```
   - Questionnaire court en fin de semaine (temps pour choisir un plat, plat commandé ou non).
5. Si l'objectif est atteint : on passe à R1. Sinon : on retourne en discovery (entretiens sur le dernier dîner
   raté : « montre-moi ce qu'il y avait dans ton frigo mardi soir »).

## Monitoring et observabilité

**Monitoring — savoir que ça casse**

| Indicateur | Seuil d'alerte |
|---|---|
| Disponibilité de l'API et du service IA (`/health`) | 2 échecs consécutifs |
| Taux d'erreur HTTP 5xx | > 2 % sur 5 min |
| Analyses IA en échec (`AiJob` *Échouée*) | > 10 % sur 1 h |
| Durée d'une analyse (création → *Terminée*) | p95 > 30 s |
| Temps de réponse des suggestions | p95 > 1 s |
| File Messenger en attente | > 50 messages |

**Observabilité — comprendre pourquoi**

- **Erreurs** remontées avec leur contexte (Sentry côté API, web et mobile), identifiant de l'analyse joint.
- **Logs structurés** JSON (Monolog) avec un identifiant de requête propagé API → worker → service IA, pour suivre
  une photo de bout en bout. Jamais de photo ni de donnée de santé dans les logs.
- **Métriques** de flux produit : photos envoyées, détections validées, aliments retirés à la validation (qualité
  de la vision), recettes ouvertes, recettes cuisinées depuis une suggestion.
- **Traces** (OpenTelemetry) sur le parcours photo → suggestions.

## Mesurer le flux de l'équipe

| Mesure | Ce qu'elle dit |
|---|---|
| Lead time (story validée → production) | Baisse quand les stories rétrécissent |
| Part des stories refusées en recette | Qualité de la discovery |
| Questions métier posées en développement, par story | Cible : tendre vers zéro |

## Retour vers la discovery

Ce qu'on apprend en production retourne à la discovery : un aliment souvent retiré à la validation enrichit les
alias du référentiel ; un taux d'échec des analyses relance le spike SP-01 ; une métrique M1 non atteinte relance les
entretiens. Les nouveaux termes vont dans le glossaire, les nouveaux cas deviennent des exemples, donc des tests.
