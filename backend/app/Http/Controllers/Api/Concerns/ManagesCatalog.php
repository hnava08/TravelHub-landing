<?php

namespace App\Http\Controllers\Api\Concerns;

use App\Models\Usuario;

trait ManagesCatalog
{
    protected function canManageCatalog(Usuario $usuario): bool
    {
        return in_array($usuario->rol, ['operador', 'dmo', 'admin'], true);
    }

    protected function ensureCanManageCatalog(Usuario $usuario): void
    {
        if (! $this->canManageCatalog($usuario)) {
            abort(403, 'No tienes permiso para gestionar el catálogo.');
        }
    }
}
