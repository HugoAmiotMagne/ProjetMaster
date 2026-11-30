FROM php:8.3-cli-alpine

RUN apk add --no-cache icu-dev postgresql-dev git unzip $PHPIZE_DEPS \
    && docker-php-ext-install intl pdo_pgsql opcache \
    && pecl install redis && docker-php-ext-enable redis \
    && apk del $PHPIZE_DEPS

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
# Autorise les plugins Composer (symfony/runtime) dans le conteneur, qui tourne en root.
ENV COMPOSER_ALLOW_SUPERUSER=1

WORKDIR /app
COPY composer.json composer.lock* symfony.lock* ./
RUN composer install --no-scripts --no-interaction --prefer-dist
COPY . .
RUN composer dump-autoload --optimize && mkdir -p var/uploads

EXPOSE 8000
# Serveur PHP intégré : suffisant en développement. En production, utiliser FrankenPHP ou PHP-FPM + Nginx.
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public"]
