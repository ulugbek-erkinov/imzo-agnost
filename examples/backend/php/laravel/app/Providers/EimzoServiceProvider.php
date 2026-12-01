<?php

namespace App\Providers;

use Illuminate\Support\Facades\Route;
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

    /**
     * The E-IMZO routes are an API: they load outside the `web` group (no session, no CSRF).
     * The challenge-response itself protects login. Keep the rest of your app on `web`.
     */
    public function boot(): void
    {
        Route::group([], base_path('routes/eimzo.php'));
    }
}
