<?php

// Loaded by App\Providers\EimzoServiceProvider, outside the `web` middleware group.

use App\Http\Controllers\EimzoController;
use Illuminate\Support\Facades\Route;

Route::match(['get', 'post'], '/frontend/{rest}', [EimzoController::class, 'frontend'])->where('rest', '.*');
Route::post('/api/auth/login', [EimzoController::class, 'login']);
Route::post('/api/auth/mobile', [EimzoController::class, 'mobile']);
Route::post('/api/documents/verify', [EimzoController::class, 'verify']);
Route::get('/api/health', [EimzoController::class, 'health']);
