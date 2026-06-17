<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesViajeAccess;
use App\Http\Controllers\Controller;
use App\Models\Atractivo;
use App\Models\Experiencia;
use App\Models\Reserva;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use AuthorizesViajeAccess;
    public function index(Request $request): JsonResponse
    {
        $usuario = $request->user();

        $viajeIds = $this->userViajeIds($request);

        $viajesCount = count($viajeIds);

        $reservasCount = Reserva::whereIn('id_viaje', $viajeIds)->count();

        return response()->json([
            'usuario' => [
                'nombre' => $usuario->nombre,
                'apellido' => $usuario->apellido,
                'rol' => $usuario->rol,
            ],
            'metricas' => [
                'viajes' => $viajesCount,
                'atractivos' => Atractivo::where('activo', 1)->count(),
                'experiencias' => Experiencia::where('activo', 1)->count(),
                'reservas' => $reservasCount,
            ],
        ]);
    }
}
