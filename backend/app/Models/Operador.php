<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Operador extends Model
{
    protected $table = 'Operadores';

    protected $primaryKey = 'id_operador';

    public $timestamps = false;

    protected $fillable = [
        'id_usuario',
        'nombre_negocio',
        'tipo_operador',
        'descripcion',
        'zona',
        'telefono',
        'correo',
        'sitio_web',
        'activo',
    ];

    public function experiencias()
    {
        return $this->hasMany(Experiencia::class, 'id_operador', 'id_operador');
    }
}
