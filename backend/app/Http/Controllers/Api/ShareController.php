<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\AuthorizesViajeAccess;
use App\Http\Controllers\Controller;
use App\Models\Viaje;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShareController extends Controller
{
    use AuthorizesViajeAccess;

    public function generate(Request $request, int $id): JsonResponse
    {
        $viaje = $this->findAuthorizedViaje($request, $id);

        $data = $request->validate([
            'modo' => ['nullable', 'in:lectura,edicion'],
        ]);

        $modo = $data['modo'] ?? 'lectura';
        $token = $this->makeShareToken((int) $viaje->id_viaje, $modo);
        $base = rtrim(config('app.frontend_url', 'http://localhost:5173'), '/');

        return response()->json([
            'token' => $token,
            'modo' => $modo,
            'url' => "{$base}/compartir/{$token}",
            'url_edicion' => $modo === 'edicion'
                ? "{$base}/app/viajes/{$viaje->id_viaje}"
                : null,
        ]);
    }

    public function show(string $token): JsonResponse
    {
        ['id' => $viajeId, 'modo' => $modo] = $this->parseShareToken($token);

        $viaje = Viaje::with(['dias.eventos.atractivo', 'reservas', 'colaboradores', 'propietario'])
            ->findOrFail($viajeId);

        return response()->json([
            'viaje' => $viaje,
            'modo' => $modo,
            'solo_lectura' => $modo === 'lectura',
        ]);
    }

    private function makeShareToken(int $viajeId, string $modo = 'lectura'): string
    {
        $sig = substr(hash_hmac('sha256', "{$viajeId}:{$modo}", config('app.key')), 0, 16);

        return rtrim(strtr(base64_encode("{$viajeId}:{$modo}:{$sig}"), '+/', '-_'), '=');
    }

    private function parseShareToken(string $token): array
    {
        $decoded = base64_decode(strtr($token, '-_', '+/'), true);

        if ($decoded === false) {
            abort(404, 'Enlace de compartir no válido.');
        }

        if (str_contains($decoded, ':')) {
            [$id, $modo, $sig] = array_pad(explode(':', $decoded, 3), 3, null);
            $expected = substr(hash_hmac('sha256', "{$id}:{$modo}", config('app.key')), 0, 16);
            if (! hash_equals($expected, (string) $sig)) {
                abort(404, 'Enlace de compartir no válido.');
            }

            return ['id' => (int) $id, 'modo' => $modo ?: 'lectura'];
        }

        if (! str_contains($decoded, '.')) {
            abort(404, 'Enlace de compartir no válido.');
        }

        [$id, $sig] = explode('.', $decoded, 2);
        $expected = substr(hash_hmac('sha256', (string) $id, config('app.key')), 0, 16);
        if (! hash_equals($expected, $sig)) {
            abort(404, 'Enlace de compartir no válido.');
        }

        return ['id' => (int) $id, 'modo' => 'lectura'];
    }
}
