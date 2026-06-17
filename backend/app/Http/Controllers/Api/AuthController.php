<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:50'],
            'apellido' => ['required', 'string', 'max:50'],
            'correo' => ['required', 'email', 'max:100', 'unique:Usuarios,correo'],
            'contrasena' => ['required', 'string', 'min:4', 'max:255'],
            'rol' => ['nullable', 'string', 'in:turista,operador'],
        ]);

        $usuario = Usuario::create([
            'nombre' => $data['nombre'],
            'apellido' => $data['apellido'],
            'correo' => $data['correo'],
            'contrasena' => Hash::make($data['contrasena']),
            'rol' => $data['rol'] ?? 'turista',
            'fecha_registro' => now(),
        ]);

        $token = $usuario->createToken('travelhub-api')->plainTextToken;

        return response()->json([
            'message' => 'Registro exitoso.',
            'token' => $token,
            'usuario' => $this->formatUsuario($usuario),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'correo' => ['required', 'email'],
            'contrasena' => ['required', 'string'],
        ]);

        $usuario = Usuario::where('correo', $data['correo'])->first();

        if (! $usuario || ! $this->verifyPassword($usuario, $data['contrasena'])) {
            throw ValidationException::withMessages([
                'correo' => ['Credenciales incorrectas.'],
            ]);
        }

        $token = $usuario->createToken('travelhub-api')->plainTextToken;

        return response()->json([
            'message' => 'Inicio de sesión exitoso.',
            'token' => $token,
            'usuario' => $this->formatUsuario($usuario),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'usuario' => $this->formatUsuario($request->user()),
        ]);
    }

    private function verifyPassword(Usuario $usuario, string $password): bool
    {
        $stored = (string) $usuario->contrasena;

        if ($this->isBcryptHash($stored)) {
            return Hash::check($password, $stored);
        }

        // Compatibilidad con datos demo insertados en texto plano (1234).
        if (! hash_equals($stored, $password)) {
            return false;
        }

        $usuario->forceFill(['contrasena' => Hash::make($password)])->save();

        return true;
    }

    private function isBcryptHash(string $value): bool
    {
        return (bool) preg_match('/^\$2[aby]\$\d{2}\$/', $value);
    }

    private function formatUsuario(Usuario $usuario): array
    {
        $usuario->loadMissing('operador');

        return [
            'id_usuario' => $usuario->id_usuario,
            'nombre' => $usuario->nombre,
            'apellido' => $usuario->apellido,
            'correo' => $usuario->correo,
            'rol' => $usuario->rol,
            'fecha_registro' => $usuario->fecha_registro,
            'id_operador' => $usuario->operador?->id_operador,
        ];
    }
}
