<?php

namespace App\Http\Controllers\Api\Concerns;

use App\Models\Viaje;
use Illuminate\Http\Request;

trait AuthorizesViajeAccess
{
    protected function findAuthorizedViaje(Request $request, int $id, bool $ownerOnly = false): Viaje
    {
        $usuarioId = $request->user()->id_usuario;

        $viaje = Viaje::findOrFail($id);

        $isOwner = (int) $viaje->id_usuario === (int) $usuarioId;
        $isCollaborator = $viaje->colaboradores()->where('Usuarios.id_usuario', $usuarioId)->exists();

        if ($ownerOnly && ! $isOwner) {
            abort(403, 'Solo el propietario puede modificar este viaje.');
        }

        if (! $isOwner && ! $isCollaborator) {
            abort(403, 'No tienes acceso a este viaje.');
        }

        return $viaje;
    }

    protected function userViajeIds(Request $request): array
    {
        $usuarioId = $request->user()->id_usuario;

        return Viaje::query()
            ->where(function ($query) use ($usuarioId) {
                $query->where('id_usuario', $usuarioId)
                    ->orWhereIn('id_viaje', function ($sub) use ($usuarioId) {
                        $sub->select('id_viaje')
                            ->from('Viajes_Usuarios')
                            ->where('id_usuario', $usuarioId);
                    });
            })
            ->pluck('id_viaje')
            ->all();
    }
}
