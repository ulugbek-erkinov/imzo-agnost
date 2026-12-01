#!/usr/bin/env bash
# Creates a fresh Laravel app in ./.app and installs these drop-in files into it.
# Used by the example tests; in your own app, copy the files the same way.
set -euo pipefail
cd "$(dirname "$0")"
APP=.app

if [ ! -f "$APP/artisan" ]; then
  composer create-project --no-interaction --prefer-dist --quiet laravel/laravel "$APP"
fi

mkdir -p "$APP/eimzo"
cp ../src/EimzoServer.php "$APP/eimzo/"
cp app/Http/Controllers/EimzoController.php "$APP/app/Http/Controllers/"
cp app/Providers/EimzoServiceProvider.php "$APP/app/Providers/"
cp config/eimzo.php "$APP/config/"
cp routes/eimzo.php "$APP/routes/"

cd "$APP"
# routes/web.php includes routes/eimzo.php
grep -q "eimzo.php" routes/web.php || printf "\nrequire __DIR__.'/eimzo.php';\n" >> routes/web.php
# bootstrap/providers.php registers the service provider
grep -q EimzoServiceProvider bootstrap/providers.php ||
  php -r '$f="bootstrap/providers.php"; file_put_contents($f, str_replace("return [", "return [\n    App\\Providers\\EimzoServiceProvider::class,", file_get_contents($f)));'
# composer.json autoloads the framework-neutral EimzoServer class
php -r '$c=json_decode(file_get_contents("composer.json"), true); $c["autoload"]["psr-4"]["ImzoKit\\Example\\"]="eimzo/"; file_put_contents("composer.json", json_encode($c, JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES)."\n");'
composer dump-autoload --quiet
echo "Laravel app with E-IMZO routes is ready in $(pwd)"
