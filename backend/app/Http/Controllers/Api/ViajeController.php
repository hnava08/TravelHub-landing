<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesViajeAccess;
use App\Http\Controllers\Controller;
use App\Models\Viaje;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class ViajeController extends Controller
{
    use AuthorizesViajeAccess;
    public function index(Request $request): JsonResponse
    {
        $usuarioId = $request->user()->id_usuario;

        $viajes = Viaje::with(['dias', 'colaboradores'])
            ->where(function ($query) use ($usuarioId) {
                $query->where('id_usuario', $usuarioId)
                    ->orWhereIn('id_viaje', function ($sub) use ($usuarioId) {
                        $sub->select('id_viaje')
                            ->from('Viajes_Usuarios')
                            ->where('id_usuario', $usuarioId);
                    });
            })
            ->orderByDesc('fecha_inicio')
            ->get();

        return response()->json(['viajes' => $viajes]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombre_viaje' => ['required', 'string', 'max:100'],
            'destino' => ['nullable', 'string', 'max:100'],
            'descripcion' => ['nullable', 'string', 'max:300'],
            'fecha_inicio' => ['required', 'date'],
            'fecha_fin' => ['required', 'date', 'after_or_equal:fecha_inicio'],
        ]);

        $this->ensureTripWithinPlanLimit($request, $data['fecha_inicio'], $data['fecha_fin']);

        $viaje = Viaje::create([
            ...$data,
            'id_usuario' => $request->user()->id_usuario,
        ]);

        $this->generarDias($viaje);

        return response()->json([
            'message' => 'Viaje creado correctamente.',
            'viaje' => $viaje->load('dias'),
        ], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $id);

        return response()->json([
            'viaje' => $viaje->load(['dias.eventos.atractivo', 'reservas', 'colaboradores', 'propietario']),
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $id, true);

        $data = $request->validate([
            'nombre_viaje' => ['sometimes', 'string', 'max:100'],
            'destino' => ['nullable', 'string', 'max:100'],
            'descripcion' => ['nullable', 'string', 'max:300'],
            'fecha_inicio' => ['sometimes', 'date'],
            'fecha_fin' => ['sometimes', 'date'],
        ]);

        $fechaInicio = $data['fecha_inicio'] ?? $viaje->fecha_inicio;
        $fechaFin = $data['fecha_fin'] ?? $viaje->fecha_fin;
        $this->ensureTripWithinPlanLimit($request, $fechaInicio, $fechaFin);

        $viaje->update($data);

        return response()->json([
            'message' => 'Viaje actualizado.',
            'viaje' => $viaje->fresh()->load('dias'),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $id, true);
        $viaje->delete();

        return response()->json(['message' => 'Viaje eliminado.']);
    }

    private function generarDias(Viaje $viaje): void
    {
        $inicio = Carbon::parse($viaje->fecha_inicio);
        $fin = Carbon::parse($viaje->fecha_fin);
        $numero = 1;

        for ($fecha = $inicio->copy(); $fecha->lte($fin); $fecha->addDay()) {
            $viaje->dias()->create([
                'numero_dia' => $numero,
                'fecha' => $fecha->toDateString(),
                'titulo' => "Día {$numero}",
            ]);
            $numero++;
        }
    }

    private function ensureTripWithinPlanLimit(Request $request, string $fechaInicio, string $fechaFin): void
    {
        if ($request->user()->rol !== 'turista') {
            return;
        }

        $inicio = Carbon::parse($fechaInicio)->startOfDay();
        $fin = Carbon::parse($fechaFin)->startOfDay();
        $days = $inicio->diffInDays($fin) + 1;

        if ($days > 3) {
            abort(422, 'El plan Freemium permite itinerarios de hasta 3 días. Actualiza a Pro para viajes más largos.');
        }
    }
}
