<?php

namespace App\Http\Controllers\Api\Concerns;

use App\Models\Operador;
use App\Models\Usuario;

trait ManagesRoles
{
    protected function canManageExperiencias(Usuario $usuario): bool
    {
        return in_array($usuario->rol, ['operador', 'admin'], true);
    }

    protected function canManageRutas(Usuario $usuario): bool
    {
        return in_array($usuario->rol, ['dmo', 'admin'], true);
    }

    protected function ensureCanManageExperiencias(Usuario $usuario): void
    {
        if (! $this->canManageExperiencias($usuario)) {
            abort(403, 'No tienes permiso para gestionar experiencias.');
        }
    }

    protected function ensureCanManageRutas(Usuario $usuario): void
    {
        if (! $this->canManageRutas($usuario)) {
            abort(403, 'No tienes permiso para gestionar rutas temáticas.');
        }
    }

    protected function resolveOperadorId(Usuario $usuario): int
    {
        $operador = Operador::firstOrCreate(
            ['id_usuario' => $usuario->id_usuario],
            [
                'nombre_negocio' => trim("{$usuario->nombre} {$usuario->apellido}"),
                'tipo_operador' => 'Guía local',
                'activo' => 1,
            ]
        );

        return (int) $operador->id_operador;
    }
}
