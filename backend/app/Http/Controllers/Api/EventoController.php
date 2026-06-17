<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesViajeAccess;
use App\Http\Controllers\Controller;
use App\Models\Evento;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventoController extends Controller
{
    use AuthorizesViajeAccess;

    public function store(Request $request, int $viajeId): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $viajeId);

        $data = $request->validate([
            'id_dia' => ['required', 'integer'],
            'titulo' => ['required', 'string', 'max:100'],
            'descripcion' => ['nullable', 'string', 'max:300'],
            'fecha_hora' => ['required', 'date'],
            'tipo_evento' => ['nullable', 'string', 'max:50'],
            'id_atractivo' => ['nullable', 'integer'],
            'id_experiencia' => ['nullable', 'integer'],
            'latitud' => ['nullable', 'numeric'],
            'longitud' => ['nullable', 'numeric'],
        ]);

        $viaje->dias()->where('id_dia', $data['id_dia'])->firstOrFail();

        $evento = Evento::create([
            ...$data,
            'id_viaje' => $viaje->id_viaje,
        ]);

        return response()->json([
            'message' => 'Actividad agregada al itinerario.',
            'evento' => $evento->load('atractivo'),
        ], 201);
    }

    public function update(Request $request, int $viajeId, int $id): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $viajeId);
        $evento = $viaje->eventos()->findOrFail($id);

        $data = $request->validate([
            'id_dia' => ['sometimes', 'integer'],
            'titulo' => ['sometimes', 'string', 'max:100'],
            'descripcion' => ['nullable', 'string', 'max:300'],
            'fecha_hora' => ['sometimes', 'date'],
            'tipo_evento' => ['nullable', 'string', 'max:50'],
            'id_atractivo' => ['nullable', 'integer'],
            'id_experiencia' => ['nullable', 'integer'],
            'latitud' => ['nullable', 'numeric'],
            'longitud' => ['nullable', 'numeric'],
        ]);

        if (isset($data['id_dia'])) {
            $viaje->dias()->where('id_dia', $data['id_dia'])->firstOrFail();
        }

        $evento->update($data);

        return response()->json([
            'message' => 'Actividad actualizada.',
            'evento' => $evento->fresh()->load('atractivo'),
        ]);
    }

    public function destroy(Request $request, int $viajeId, int $id): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $viajeId);
        $viaje->eventos()->findOrFail($id)->delete();

        return response()->json(['message' => 'Actividad eliminada del itinerario.']);
    }
}
