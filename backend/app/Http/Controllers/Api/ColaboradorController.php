<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesViajeAccess;
use App\Http\Controllers\Controller;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ColaboradorController extends Controller
{
    use AuthorizesViajeAccess;

    public function store(Request $request, int $viajeId): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $viajeId, true);

        $data = $request->validate([
            'correo' => ['required', 'email'],
            'rol' => ['nullable', 'string', 'max:20'],
        ]);

        $usuario = Usuario::where('correo', $data['correo'])->first();

        if (! $usuario) {
            return response()->json(['message' => 'No existe un usuario con ese correo.'], 422);
        }

        if ((int) $viaje->id_usuario === (int) $usuario->id_usuario) {
            return response()->json(['message' => 'El propietario ya forma parte del viaje.'], 422);
        }

        if ($viaje->colaboradores()->where('Usuarios.id_usuario', $usuario->id_usuario)->exists()) {
            return response()->json(['message' => 'Ese usuario ya es colaborador.'], 422);
        }

        $viaje->colaboradores()->attach($usuario->id_usuario, [
            'rol' => $data['rol'] ?? 'Invitado',
        ]);

        return response()->json([
            'message' => 'Colaborador invitado correctamente.',
            'colaboradores' => $viaje->fresh()->colaboradores,
        ], 201);
    }

    public function destroy(Request $request, int $viajeId, int $userId): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $viajeId, true);

        if ((int) $viaje->id_usuario === (int) $userId) {
            return response()->json(['message' => 'No puedes quitar al propietario del viaje.'], 422);
        }

        $viaje->colaboradores()->detach($userId);

        return response()->json([
            'message' => 'Colaborador eliminado del viaje.',
            'colaboradores' => $viaje->fresh()->colaboradores,
        ]);
    }
}
