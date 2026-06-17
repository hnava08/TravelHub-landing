<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ManagesRoles;
use App\Http\Controllers\Controller;
use App\Models\Experiencia;
use App\Models\Operador;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExperienciaController extends Controller
{
    use ManagesRoles;

    public function index(Request $request): JsonResponse
    {
        $usuario = $request->user();
        $query = Experiencia::with('atractivo');

        if (! $request->boolean('gestion') || ! $this->canManageExperiencias($usuario)) {
            $query->where('activo', 1);
        } elseif ($usuario->rol === 'operador') {
            $operadorId = Operador::where('id_usuario', $usuario->id_usuario)->value('id_operador');
            if ($operadorId) {
                $query->where('id_operador', $operadorId);
            }
        }

        if ($request->filled('buscar')) {
            $term = $request->string('buscar');
            $query->where(function ($builder) use ($term) {
                $builder->where('nombre', 'like', "%{$term}%")
                    ->orWhere('descripcion', 'like', "%{$term}%");
            });
        }

        $experiencias = $query->orderBy('nombre')->get();

        return response()->json(['experiencias' => $experiencias]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $query = Experiencia::with('atractivo');

        if (! $this->canManageExperiencias($request->user())) {
            $query->where('activo', 1);
        }

        $experiencia = $query->findOrFail($id);

        return response()->json(['experiencia' => $experiencia]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureCanManageExperiencias($request->user());

        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:120'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'precio' => ['required', 'numeric', 'min:0'],
            'duracion_minutos' => ['nullable', 'integer', 'min:1'],
            'enlace_reserva' => ['nullable', 'string', 'max:300'],
            'cupo_maximo' => ['nullable', 'integer', 'min:1'],
            'disponibilidad' => ['nullable', 'string', 'max:200'],
            'id_atractivo' => ['nullable', 'integer'],
        ]);

        $experiencia = Experiencia::create([
            ...$data,
            'id_operador' => $this->resolveOperadorId($request->user()),
            'activo' => 1,
        ]);

        return response()->json([
            'message' => 'Experiencia publicada correctamente.',
            'experiencia' => $experiencia->load('atractivo'),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $this->ensureCanManageExperiencias($request->user());
        $experiencia = $this->findManagedExperiencia($request, $id);

        $data = $request->validate([
            'nombre' => ['sometimes', 'string', 'max:120'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'precio' => ['sometimes', 'numeric', 'min:0'],
            'duracion_minutos' => ['nullable', 'integer', 'min:1'],
            'enlace_reserva' => ['nullable', 'string', 'max:300'],
            'cupo_maximo' => ['nullable', 'integer', 'min:1'],
            'disponibilidad' => ['nullable', 'string', 'max:200'],
            'id_atractivo' => ['nullable', 'integer'],
            'activo' => ['nullable', 'boolean'],
        ]);

        $experiencia->update($data);

        return response()->json([
            'message' => 'Experiencia actualizada.',
            'experiencia' => $experiencia->fresh()->load('atractivo'),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->ensureCanManageExperiencias($request->user());
        $experiencia = $this->findManagedExperiencia($request, $id);
        $experiencia->update(['activo' => 0]);

        return response()->json(['message' => 'Experiencia desactivada.']);
    }

    private function findManagedExperiencia(Request $request, int $id): Experiencia
    {
        $usuario = $request->user();
        $query = Experiencia::query();

        if ($usuario->rol === 'operador') {
            $operadorId = Operador::where('id_usuario', $usuario->id_usuario)->value('id_operador');
            $query->where('id_operador', $operadorId);
        }

        return $query->findOrFail($id);
    }
}
