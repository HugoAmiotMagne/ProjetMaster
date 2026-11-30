# FitFridge (ProjetMaster)

Plateforme web + mobile de cuisine et de nutrition pour sportifs : frigo virtuel (photo, voix, code-barres),
recettes avec calcul nutritionnel, « que puis-je cuisiner ? », liste de courses, planning et suivi des macros.

> Nom de travail. Les calculs nutritionnels sont indicatifs et ne remplacent pas un avis médical.

## Structure

```
apps/web            Site Next.js (App Router)
apps/mobile         Application Expo (React Native, Expo Router)
services/api        API Symfony 7 + API Platform (PostgreSQL, Redis, Messenger, JWT)
services/ai         Service IA FastAPI (vision, voix, score de correspondance)
packages/shared-types   Types TypeScript partagés
packages/api-client     Client HTTP partagé web/mobile (jetons, rafraîchissement, utilitaires)
docs                Architecture et référence de l'API
```

## Prérequis

À installer une seule fois sur l'ordinateur :

| Outil | Version | Pourquoi | Lien |
|---|---|---|---|
| Git | récente | récupérer le projet | https://git-scm.com/downloads |
| Docker Desktop | récente (Compose v2 inclus) | Postgres, Redis, API, worker, service IA | https://www.docker.com/products/docker-desktop |
| Node.js | 20 ou plus (22 testé) | site web et application mobile | https://nodejs.org |
| Expo Go | dernière version | tester l'app sur téléphone (App Store / Play Store) | — |

Facultatif : `make` (Linux/Mac, ou Git Bash sous Windows) pour raccourcir les commandes. Sous Windows, tout fonctionne
aussi sans `make` avec les commandes `docker compose` indiquées ci-dessous.

Ports utilisés (à libérer si besoin) : 3000 (site), 5432 (Postgres), 8000 (API), 8001 (service IA), 8081 (Metro/Expo).

Vérifier l'installation :

```bash
git --version
docker --version && docker compose version
node --version && npm --version
```

Docker Desktop doit être **lancé** (icône verte) avant l'étape 2.

## Installation pas à pas

### 1. Récupérer le projet

```bash
git clone https://github.com/<votre-compte>/ProjetMaster.git
cd ProjetMaster
```

### 2. Configuration

```bash
cp .env.example .env
```

Sous Windows PowerShell : `Copy-Item .env.example .env`.
Laisser `AI_MOCK=true` pour tester sans clé d'IA. Changer `APP_SECRET`, `JWT_PASSPHRASE` et `AI_INTERNAL_TOKEN`
dès que l'app sort de votre machine.

### 3. Back-end (Postgres, Redis, API, worker, service IA)

```bash
docker compose up -d --build
docker compose exec api composer install
docker compose exec api php bin/console lexik:jwt:generate-keypair --skip-if-exists
docker compose exec api php bin/console make:migration --no-interaction
docker compose exec api php bin/console doctrine:migrations:migrate --no-interaction
docker compose exec api php bin/console app:seed
```

Avec `make` : `make up install` remplace cette étape.

Vérifier : http://localhost:8000/api/docs (documentation de l'API) et http://localhost:8001/health (service IA).

### 4. Site web

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
npm run web
```

Ouvrir http://localhost:3000, créer un compte, remplir le profil sportif, puis explorer les recettes et le frigo.

### 5. Application mobile

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Éditer `apps/mobile/.env` et mettre l'adresse IP locale du PC dans `EXPO_PUBLIC_API_URL` (pas `localhost`, que le
téléphone ne voit pas) :

- IP du PC : `ipconfig` (Windows), `ifconfig` ou `ip a` (Mac/Linux), par exemple `http://192.168.1.20:8000`.
- Émulateur Android : `http://10.0.2.2:8000`. Simulateur iOS : `http://localhost:8000`.
- Téléphone et PC doivent être sur le même Wi-Fi.

```bash
npm run mobile
```

Scanner le QR code avec Expo Go (Android) ou l'appareil photo (iOS).

### Arrêter / relancer

```bash
docker compose down          # arrête (les données Postgres sont conservées)
docker compose down -v       # arrête ET efface la base
docker compose up -d         # relance, sans refaire l'étape 3
```

### Problèmes fréquents

| Symptôme | Piste |
|---|---|
| `Cannot connect to the Docker daemon` | Lancer Docker Desktop, attendre qu'il soit prêt. |
| Port déjà utilisé | Arrêter le service qui l'occupe ou changer le port dans `docker-compose.yml`. |
| L'API répond 500 au premier lancement | `docker compose logs api`. Vérifier que `composer install` et les migrations ont bien tourné. |
| `JWT` : clés introuvables | Relancer `lexik:jwt:generate-keypair --skip-if-exists`. |
| Le mobile n'atteint pas l'API | Mauvaise IP dans `apps/mobile/.env`, pare-feu Windows, ou réseaux Wi-Fi différents. Redémarrer Expo avec `npx expo start -c`. |
| Erreur de CORS dans le navigateur | Adapter `CORS_ALLOW_ORIGIN` dans `.env` puis `docker compose up -d api`. |
| Photo et voix renvoient toujours les mêmes aliments | Normal avec `AI_MOCK=true` : voir « IA réelle » plus bas. |

- API : http://localhost:8000/api, documentation OpenAPI : http://localhost:8000/api/docs
- Service IA : http://localhost:8001/docs

La première migration est générée à partir des entités (`make:migration`) : versionnez le fichier créé dans
`services/api/migrations/`, puis utilisez une migration par changement de schéma.

### Compte administrateur

Les administrateurs gèrent les ingrédients et toutes les recettes. Après inscription :

```bash
docker compose exec postgres psql -U fitfridge -c "UPDATE app_user SET roles = '[\"ROLE_ADMIN\"]' WHERE email = 'vous@exemple.fr'"
```

### Données de référence

`app:seed` charge un jeu de démonstration (47 ingrédients, 10 recettes) aux valeurs arrondies.
Pour la table Ciqual de l'ANSES, exportez le fichier officiel en CSV puis :

```bash
docker compose exec api php bin/console app:import-ciqual chemin/vers/ciqual.csv
```

Les intitulés de colonnes varient selon l'édition : la commande les accepte en options (`--col-kcal`, etc.)
et liste les colonnes du fichier si l'une d'elles est introuvable.

### IA réelle

Dans `.env` : `AI_MOCK=false`, `ANTHROPIC_API_KEY` (photo et extraction des ingrédients) et `OPENAI_API_KEY`
(transcription Whisper), puis `docker compose up -d ai`.

## Qualité

```bash
docker compose exec api vendor/bin/phpunit        # tests PHP
docker compose exec api composer lint             # PHP-CS-Fixer + PHPStan
cd services/ai && pytest && ruff check .          # service IA
npm run lint && npm run typecheck && npm test     # web, mobile, paquets partagés
```

La CI GitHub Actions (`.github/workflows/ci.yml`) exécute ces contrôles sur chaque pull request.

## Sécurité et RGPD

- Mots de passe hachés (`auto`), JWT de 15 minutes + refresh token à usage unique, limitation des tentatives
  de connexion et d'inscription, CORS restreint.
- Données cloisonnées par utilisateur au niveau des requêtes (`OwnerExtension`).
- Poids, allergies et objectif : consentement explicite, enregistré avec sa date.
- Export de toutes les données (`GET /api/me/export`) et suppression du compte (`DELETE /api/me`).
- Photos et enregistrements supprimés dès la fin de l'analyse.

Voir `docs/architecture.md` pour les choix techniques et `docs/api.md` pour les routes.
