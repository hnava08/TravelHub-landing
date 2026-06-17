<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Usuario extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'Usuarios';

    protected $primaryKey = 'id_usuario';

    public $timestamps = false;

    protected $fillable = [
        'nombre',
        'apellido',
        'correo',
        'contrasena',
        'rol',
        'fecha_registro',
    ];

    protected $hidden = [
        'contrasena',
    ];

    public function getAuthPasswordName(): string
    {
        return 'contrasena';
    }

    public function viajes()
    {
        return $this->hasMany(Viaje::class, 'id_usuario', 'id_usuario');
    }

    public function operador()
    {
        return $this->hasOne(Operador::class, 'id_usuario', 'id_usuario');
    }
}
