<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Atractivo extends Model
{
    protected $table = 'Atractivos';

    protected $primaryKey = 'id_atractivo';

    public $timestamps = false;

    protected $fillable = [
        'id_operador',
        'id_usuario',
        'nombre',
        'categoria',
        'zona',
        'descripcion',
        'latitud',
        'longitud',
        'costo_aprox',
        'duracion_minutos',
        'horario_apertura',
        'horario_cierre',
        'activo',
        'verificado',
    ];
}
