<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RutaTematica extends Model
{
    protected $table = 'Rutas_Tematicas';

    protected $primaryKey = 'id_ruta';

    public $timestamps = false;

    protected $fillable = [
        'id_usuario',
        'nombre',
        'descripcion',
        'tipo_ruta',
        'destino',
        'duracion_dias',
        'oficial',
        'activo',
    ];

    protected $casts = [
        'oficial' => 'boolean',
        'activo' => 'boolean',
    ];

    public function atractivos()
    {
        return $this->belongsToMany(
            Atractivo::class,
            'Ruta_Atractivos',
            'id_ruta',
            'id_atractivo'
        )->withPivot('orden', 'dia_sugerido')->orderByPivot('orden');
    }
}
