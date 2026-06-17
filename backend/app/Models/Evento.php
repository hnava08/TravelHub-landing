<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Evento extends Model
{
    protected $table = 'Eventos';

    protected $primaryKey = 'id_evento';

    public $timestamps = false;

    protected $fillable = [
        'id_viaje',
        'id_dia',
        'id_atractivo',
        'id_experiencia',
        'titulo',
        'descripcion',
        'fecha_hora',
        'tipo_evento',
        'latitud',
        'longitud',
    ];

    protected $casts = [
        'fecha_hora' => 'datetime',
    ];

    public function atractivo()
    {
        return $this->belongsTo(Atractivo::class, 'id_atractivo', 'id_atractivo');
    }
}
