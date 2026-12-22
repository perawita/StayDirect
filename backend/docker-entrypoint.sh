#!/bin/sh
set -e

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
fi

# Sinkronkan variabel Docker ke .env agar php artisan serve selalu membaca host MySQL Docker
set_env() {
  key="$1"
  val="$2"
  if [ -n "$val" ]; then
    if grep -q "^${key}=" .env; then
      sed -i "s|^${key}=.*|${key}=${val}|" .env
    else
      echo "${key}=${val}" >> .env
    fi
  fi
}

set_env "APP_ENV" "${APP_ENV:-local}"
set_env "APP_DEBUG" "${APP_DEBUG:-true}"
set_env "APP_URL" "${APP_URL:-http://localhost:8000}"
set_env "DB_CONNECTION" "${DB_CONNECTION:-mysql}"
set_env "DB_HOST" "${DB_HOST:-mysql}"
set_env "DB_PORT" "${DB_PORT:-3306}"
set_env "DB_DATABASE" "${DB_DATABASE:-staydirect_hotel}"
set_env "DB_USERNAME" "${DB_USERNAME:-root}"
set_env "DB_PASSWORD" "${DB_PASSWORD:-secret}"

if ! grep -q "^APP_KEY=base64:" .env 2>/dev/null; then
  php artisan key:generate --force
fi

echo "Menunggu MySQL siap..."
until php -r "new PDO('mysql:host=' . getenv('DB_HOST') . ';port=' . (getenv('DB_PORT') ?: '3306'), getenv('DB_USERNAME'), getenv('DB_PASSWORD'));" 2>/dev/null; do
  sleep 2
done

php artisan config:clear
php artisan migrate --force

exec php artisan serve --host=0.0.0.0 --port=8000
