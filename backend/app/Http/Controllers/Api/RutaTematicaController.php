<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ManagesRoles;
use App\Http\Controllers\Controller;
use App\Models\RutaTematica;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RutaTematicaController extends Controller
{
    use ManagesRoles;

    public function index(Request $request): JsonResponse
    {
        $usuario = $request->user();
        $query = RutaTematica::with('atractivos');

        if (! $request->boolean('gestion') || ! $this->canManageRutas($usuario)) {
            $query->where('activo', 1);
        }

        if ($request->filled('tipo_ruta')) {
            $query->where('tipo_ruta', $request->string('tipo_ruta'));
        }

        if ($request->filled('destino')) {
            $query->where('destino', 'like', '%'.$request->string('destino').'%');
        }

        if ($request->filled('buscar')) {
            $term = $request->string('buscar');
            $query->where(function ($builder) use ($term) {
                $builder->where('nombre', 'like', "%{$term}%")
                    ->orWhere('descripcion', 'like', "%{$term}%");
            });
        }

        $rutas = $query->orderByDesc('oficial')->orderBy('nombre')->get();

        return response()->json(['rutas' => $rutas]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $query = RutaTematica::with('atractivos');

        if (! $this->canManageRutas($request->user())) {
            $query->where('activo', 1);
        }

        $ruta = $query->findOrFail($id);

        return response()->json(['ruta' => $ruta]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->ensureCanManageRutas($request->user());

        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:120'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'tipo_ruta' => ['required', 'string', 'max:50'],
            'destino' => ['required', 'string', 'max:100'],
            'duracion_dias' => ['nullable', 'integer', 'min:1'],
            'oficial' => ['nullable', 'boolean'],
            'paradas' => ['nullable', 'array'],
            'paradas.*.id_atractivo' => ['required', 'integer'],
            'paradas.*.orden' => ['required', 'integer'],
            'paradas.*.dia_sugerido' => ['nullable', 'integer'],
        ]);

        $usuario = $request->user();
        $canMarkOfficial = in_array($usuario->rol, ['dmo', 'admin'], true);

        $ruta = RutaTematica::create([
            'nombre' => $data['nombre'],
            'descripcion' => $data['descripcion'] ?? null,
            'tipo_ruta' => $data['tipo_ruta'],
            'destino' => $data['destino'],
            'duracion_dias' => $data['duracion_dias'] ?? null,
            'id_usuario' => $usuario->id_usuario,
            'oficial' => $canMarkOfficial ? ($data['oficial'] ?? true) : false,
            'activo' => 1,
        ]);

        $this->syncParadas($ruta, $data['paradas'] ?? []);

        return response()->json([
            'message' => 'Ruta temática creada correctamente.',
            'ruta' => $ruta->fresh()->load('atractivos'),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $this->ensureCanManageRutas($request->user());
        $ruta = $this->findManagedRuta($request, $id);

        $data = $request->validate([
            'nombre' => ['sometimes', 'string', 'max:120'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'tipo_ruta' => ['sometimes', 'string', 'max:50'],
            'destino' => ['sometimes', 'string', 'max:100'],
            'duracion_dias' => ['nullable', 'integer', 'min:1'],
            'oficial' => ['nullable', 'boolean'],
            'activo' => ['nullable', 'boolean'],
            'paradas' => ['nullable', 'array'],
            'paradas.*.id_atractivo' => ['required', 'integer'],
            'paradas.*.orden' => ['required', 'integer'],
            'paradas.*.dia_sugerido' => ['nullable', 'integer'],
        ]);

        $usuario = $request->user();
        if (! in_array($usuario->rol, ['dmo', 'admin'], true)) {
            unset($data['oficial']);
        }

        $paradas = $data['paradas'] ?? null;
        unset($data['paradas']);

        $ruta->update($data);

        if (is_array($paradas)) {
            $this->syncParadas($ruta, $paradas);
        }

        return response()->json([
            'message' => 'Ruta temática actualizada.',
            'ruta' => $ruta->fresh()->load('atractivos'),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->ensureCanManageRutas($request->user());
        $ruta = $this->findManagedRuta($request, $id);
        $ruta->update(['activo' => 0]);

        return response()->json(['message' => 'Ruta temática desactivada.']);
    }

    private function findManagedRuta(Request $request, int $id): RutaTematica
    {
        $usuario = $request->user();
        $query = RutaTematica::query();

        if ($usuario->rol === 'dmo') {
            $query->where('id_usuario', $usuario->id_usuario);
        }

        return $query->findOrFail($id);
    }

    private function syncParadas(RutaTematica $ruta, array $paradas): void
    {
        $sync = [];
        foreach ($paradas as $parada) {
            $sync[(int) $parada['id_atractivo']] = [
                'orden' => (int) $parada['orden'],
                'dia_sugerido' => $parada['dia_sugerido'] ?? null,
            ];
        }
        $ruta->atractivos()->sync($sync);
    }
}
