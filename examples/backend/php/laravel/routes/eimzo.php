<?php

// Include from routes/web.php:  require __DIR__.'/eimzo.php';

use App\Http\Controllers\EimzoController;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Route;

// The challenge-response itself protects login; keep CSRF on for the rest of your app.
Route::withoutMiddleware([ValidateCsrfToken::class])->group(function () {
    Route::match(['get', 'post'], '/frontend/{rest}', [EimzoController::class, 'frontend'])->where('rest', '.*');
    Route::post('/api/auth/login', [EimzoController::class, 'login']);
    Route::post('/api/auth/mobile', [EimzoController::class, 'mobile']);
    Route::post('/api/documents/verify', [EimzoController::class, 'verify']);
    Route::get('/api/health', [EimzoController::class, 'health']);
});
