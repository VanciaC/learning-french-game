FROM php:8.4-fpm AS base

RUN apt-get update && apt-get install -y git unzip libicu-dev libzip-dev \
    && docker-php-ext-install intl pdo_mysql zip opcache

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Production : le code et ses dépendances sont dans l'image, il n'y a plus de dossier partagé.
FROM base AS prod

ENV APP_ENV=prod APP_DEBUG=0

RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/prod.ini "$PHP_INI_DIR/conf.d/zz-prod.ini"

# Les dépendances d'abord : tant que composer.lock ne change pas, Docker réutilise cette étape.
COPY composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --prefer-dist

COPY . .
RUN composer dump-autoload --no-dev --classmap-authoritative \
    && php bin/console cache:warmup \
    && mkdir -p config/jwt \
    && chown -R www-data:www-data var config/jwt

USER www-data

# Développement : les outils seulement. Le code vient du dossier partagé.
FROM base AS dev
