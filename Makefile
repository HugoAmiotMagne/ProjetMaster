CONSOLE = docker compose exec api php bin/console

.PHONY: up down install migration migrate seed test lint

up:            ## Démarre Postgres, Redis, l'API, le worker et le service IA
	docker compose up -d --build

down:
	docker compose down

install:       ## Premier lancement : dépendances, clés JWT, schéma, données de démo
	docker compose exec api composer install
	$(CONSOLE) lexik:jwt:generate-keypair --skip-if-exists
	$(MAKE) migration migrate seed

migration:     ## Génère une migration à partir des entités
	$(CONSOLE) make:migration --no-interaction

migrate:
	$(CONSOLE) doctrine:migrations:migrate --no-interaction

seed:
	$(CONSOLE) app:seed

test:
	docker compose exec api vendor/bin/phpunit
	docker compose run --rm ai sh -c "pip install -q -r requirements-dev.txt && pytest -q"
	npm test

lint:
	docker compose exec api composer lint
	npm run lint && npm run typecheck
