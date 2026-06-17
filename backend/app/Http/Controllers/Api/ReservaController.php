<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesViajeAccess;
use App\Http\Controllers\Controller;
use App\Models\Reserva;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReservaController extends Controller
{
    use AuthorizesViajeAccess;

    public function index(Request $request): JsonResponse
    {
        $viajeIds = $this->userViajeIds($request);

        $reservas = Reserva::with(['viaje', 'experiencia'])
            ->whereIn('id_viaje', $viajeIds)
            ->orderByDesc('fecha_inicio')
            ->get();

        return response()->json(['reservas' => $reservas]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id_viaje' => ['required', 'integer'],
            'tipo_reserva' => ['required', 'string', 'max:50'],
            'proveedor' => ['nullable', 'string', 'max:100'],
            'codigo_reserva' => ['nullable', 'string', 'max:50'],
            'origen' => ['nullable', 'string', 'max:100'],
            'destino' => ['nullable', 'string', 'max:100'],
            'fecha_inicio' => ['required', 'date'],
            'fecha_fin' => ['nullable', 'date'],
            'estado' => ['nullable', 'string', 'max:30'],
            'id_experiencia' => ['nullable', 'integer', 'exists:Experiencias,id_experiencia'],
        ]);

        $this->findAuthorizedViaje($request, (int) $data['id_viaje']);

        if (isset($data['id_experiencia']) && $data['tipo_reserva'] !== 'Experiencia') {
            $data['tipo_reserva'] = 'Experiencia';
        }

        $reserva = Reserva::create([
            ...$data,
            'estado' => $data['estado'] ?? 'Activa',
        ]);

        return response()->json([
            'message' => 'Reserva creada correctamente.',
            'reserva' => $reserva->load(['viaje', 'experiencia']),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $reserva = $this->findUserReserva($request, $id);

        $data = $request->validate([
            'tipo_reserva' => ['sometimes', 'string', 'max:50'],
            'proveedor' => ['nullable', 'string', 'max:100'],
            'codigo_reserva' => ['nullable', 'string', 'max:50'],
            'origen' => ['nullable', 'string', 'max:100'],
            'destino' => ['nullable', 'string', 'max:100'],
            'fecha_inicio' => ['sometimes', 'date'],
            'fecha_fin' => ['nullable', 'date'],
            'estado' => ['nullable', 'string', 'max:30'],
            'id_experiencia' => ['nullable', 'integer', 'exists:Experiencias,id_experiencia'],
        ]);

        $reserva->update($data);

        return response()->json([
            'message' => 'Reserva actualizada.',
            'reserva' => $reserva->fresh()->load(['viaje', 'experiencia']),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $reserva = $this->findUserReserva($request, $id);
        $reserva->delete();

        return response()->json(['message' => 'Reserva eliminada.']);
    }

    private function findUserReserva(Request $request, int $id): Reserva
    {
        $viajeIds = $this->userViajeIds($request);

        return Reserva::whereIn('id_viaje', $viajeIds)->findOrFail($id);
    }
}
