<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ManagesCatalog;
use App\Http\Controllers\Api\Concerns\ManagesRoles;
use App\Http\Controllers\Controller;
use App\Models\Atractivo;
use App\Models\Operador;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AtractivoController extends Controller
{
    use ManagesCatalog;
    use ManagesRoles;

    public function index(Request $request): JsonResponse
    {
        $query = Atractivo::query();

        if (! $request->boolean('gestion') || ! $this->canManageCatalog($request->user())) {
            $query->where('activo', 1);
        }

        if ($request->filled('categoria')) {
            $query->where('categoria', $request->string('categoria'));
        }

        if ($request->filled('zona')) {
            $query->where('zona', 'like', '%'.$request->string('zona').'%');
        }

        if ($request->filled('buscar')) {
            $term = $request->string('buscar');
            $query->where(function ($builder) use ($term) {
                $builder->where('nombre', 'like', "%{$term}%")
                    ->orWhere('descripcion', 'like', "%{$term}%");
            });
        }

        if ($request->filled('presupuesto_max')) {
            $query->where('costo_aprox', '<=', (float) $request->input('presupuesto_max'));
        }

        if ($request->filled('presupuesto_min')) {
            $query->where('costo_aprox', '>=', (float) $request->input('presupuesto_min'));
        }

        if ($request->filled('duracion_max')) {
            $query->where('duracion_minutos', '<=', (int) $request->input('duracion_max'));
        }

        $atractivos = $query->orderBy('nombre')->get();

        return response()->json(['atractivos' => $atractivos]);
    }

    public function show(int $id): JsonResponse
    {
        $atractivo = Atractivo::findOrFail($id);

        return response()->json(['atractivo' => $atractivo]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureCanManageCatalog($request->user());

        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:120'],
            'categoria' => ['required', 'string', 'max:50'],
            'zona' => ['required', 'string', 'max:100'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'latitud' => ['nullable', 'numeric'],
            'longitud' => ['nullable', 'numeric'],
            'costo_aprox' => ['nullable', 'numeric'],
            'duracion_minutos' => ['nullable', 'integer'],
            'horario_apertura' => ['nullable', 'string', 'max:10'],
            'horario_cierre' => ['nullable', 'string', 'max:10'],
            'verificado' => ['nullable', 'boolean'],
        ]);

        $usuario = $request->user();
        $canVerify = in_array($usuario->rol, ['dmo', 'admin'], true);
        $operadorId = in_array($usuario->rol, ['operador', 'admin'], true)
            ? $this->resolveOperadorId($usuario)
            : null;

        $atractivo = Atractivo::create([
            ...$data,
            'id_usuario' => $usuario->id_usuario,
            'id_operador' => $operadorId,
            'activo' => 1,
            'verificado' => $canVerify ? ($data['verificado'] ?? true) : false,
        ]);

        return response()->json([
            'message' => 'Atractivo publicado correctamente.',
            'atractivo' => $atractivo,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $this->ensureCanManageCatalog($request->user());

        $atractivo = Atractivo::findOrFail($id);

        $data = $request->validate([
            'nombre' => ['sometimes', 'string', 'max:120'],
            'categoria' => ['sometimes', 'string', 'max:50'],
            'zona' => ['sometimes', 'string', 'max:100'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'latitud' => ['nullable', 'numeric'],
            'longitud' => ['nullable', 'numeric'],
            'costo_aprox' => ['nullable', 'numeric'],
            'duracion_minutos' => ['nullable', 'integer'],
            'activo' => ['nullable', 'boolean'],
            'verificado' => ['nullable', 'boolean'],
        ]);

        $usuario = $request->user();
        if (! in_array($usuario->rol, ['dmo', 'admin'], true)) {
            unset($data['verificado']);
        }

        $atractivo->update($data);

        return response()->json([
            'message' => 'Atractivo actualizado.',
            'atractivo' => $atractivo->fresh(),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->ensureCanManageCatalog($request->user());

        $atractivo = Atractivo::findOrFail($id);
        $atractivo->update(['activo' => 0]);

        return response()->json(['message' => 'Atractivo desactivado.']);
    }
}
