<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ManagesRoles;
use App\Http\Controllers\Controller;
use App\Models\Operador;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PlanController extends Controller
{
    use ManagesRoles;

    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'plan' => ['required', 'string', 'in:pro,enterprise'],
            'cardholder' => ['required', 'string', 'max:100'],
            'card_number' => ['required', 'string', 'min:13', 'max:23'],
            'expiry' => ['required', 'string', 'regex:/^\d{2}\/\d{2}$/'],
            'cvv' => ['required', 'string', 'min:3', 'max:4'],
        ]);

        /** @var Usuario $usuario */
        $usuario = $request->user();

        if (! $this->canUpgradeTo($usuario, $data['plan'])) {
            return response()->json([
                'message' => 'No puedes cambiar a ese plan desde tu suscripción actual.',
            ], 422);
        }

        $digits = preg_replace('/\D/', '', $data['card_number']);
        if (strlen($digits) < 13 || strlen($digits) > 19) {
            return response()->json(['message' => 'Número de tarjeta inválido.'], 422);
        }

        // Simulación académica: no hay pasarela real; cualquier tarjeta válida es aceptada.
        $targetRol = $data['plan'] === 'pro' ? 'operador' : 'dmo';
        $usuario->update(['rol' => $targetRol]);

        if ($targetRol === 'operador') {
            $this->resolveOperadorId($usuario);
        }

        $amount = $data['plan'] === 'pro' ? 49 : 120;

        return response()->json([
            'message' => 'Pago procesado. Tu plan ha sido actualizado.',
            'usuario' => $this->formatUsuario($usuario->fresh()),
            'receipt' => [
                'plan' => $data['plan'],
                'amount_usd' => $amount,
                'card_last4' => substr($digits, -4),
                'reference' => 'TH-'.strtoupper(Str::random(8)),
            ],
        ]);
    }

    private function canUpgradeTo(Usuario $usuario, string $plan): bool
    {
        $current = match ($usuario->rol) {
            'operador' => 'pro',
            'dmo', 'admin' => 'enterprise',
            default => 'freemium',
        };

        if ($current === 'enterprise') {
            return false;
        }

        if ($plan === 'pro') {
            return $current === 'freemium';
        }

        return in_array($current, ['freemium', 'pro'], true);
    }

    private function formatUsuario(Usuario $usuario): array
    {
        return [
            'id_usuario' => $usuario->id_usuario,
            'nombre' => $usuario->nombre,
            'apellido' => $usuario->apellido,
            'correo' => $usuario->correo,
            'rol' => $usuario->rol,
            'fecha_registro' => $usuario->fecha_registro,
        ];
    }
}
