<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use ImzoKit\Example\EimzoServer;

/** Register in bootstrap/providers.php. */
final class EimzoServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(EimzoServer::class, fn () => new EimzoServer(
            config('eimzo.server_url'),
            config('eimzo.host'),
        ));
    }
}
