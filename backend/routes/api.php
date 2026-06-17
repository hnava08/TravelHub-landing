<?php

use App\Http\Controllers\Api\AtractivoController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ColaboradorController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EventoController;
use App\Http\Controllers\Api\ExperienciaController;
use App\Http\Controllers\Api\PlanController;
use App\Http\Controllers\Api\ReservaController;
use App\Http\Controllers\Api\RutaTematicaController;
use App\Http\Controllers\Api\ShareController;
use App\Http\Controllers\Api\ViajeController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'app' => 'TravelHub API',
]));

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/compartir/{token}', [ShareController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/plan/checkout', [PlanController::class, 'checkout']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::apiResource('viajes', ViajeController::class);
    Route::post('/viajes/{id}/compartir', [ShareController::class, 'generate']);

    Route::post('/viajes/{viajeId}/colaboradores', [ColaboradorController::class, 'store']);
    Route::delete('/viajes/{viajeId}/colaboradores/{userId}', [ColaboradorController::class, 'destroy']);

    Route::post('/viajes/{viajeId}/eventos', [EventoController::class, 'store']);
    Route::put('/viajes/{viajeId}/eventos/{id}', [EventoController::class, 'update']);
    Route::delete('/viajes/{viajeId}/eventos/{id}', [EventoController::class, 'destroy']);

    Route::get('/atractivos', [AtractivoController::class, 'index']);
    Route::post('/atractivos', [AtractivoController::class, 'store']);
    Route::get('/atractivos/{id}', [AtractivoController::class, 'show']);
    Route::put('/atractivos/{id}', [AtractivoController::class, 'update']);
    Route::delete('/atractivos/{id}', [AtractivoController::class, 'destroy']);

    Route::get('/experiencias', [ExperienciaController::class, 'index']);
    Route::post('/experiencias', [ExperienciaController::class, 'store']);
    Route::get('/experiencias/{id}', [ExperienciaController::class, 'show']);
    Route::put('/experiencias/{id}', [ExperienciaController::class, 'update']);
    Route::delete('/experiencias/{id}', [ExperienciaController::class, 'destroy']);

    Route::get('/reservas', [ReservaController::class, 'index']);
    Route::post('/reservas', [ReservaController::class, 'store']);
    Route::put('/reservas/{id}', [ReservaController::class, 'update']);
    Route::delete('/reservas/{id}', [ReservaController::class, 'destroy']);

    Route::get('/rutas', [RutaTematicaController::class, 'index']);
    Route::post('/rutas', [RutaTematicaController::class, 'store']);
    Route::get('/rutas/{id}', [RutaTematicaController::class, 'show']);
    Route::put('/rutas/{id}', [RutaTematicaController::class, 'update']);
    Route::delete('/rutas/{id}', [RutaTematicaController::class, 'destroy']);
});
