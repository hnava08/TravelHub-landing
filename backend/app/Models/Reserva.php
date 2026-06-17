<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reserva extends Model
{
    protected $table = 'Reservas';

    protected $primaryKey = 'id_reserva';

    public $timestamps = false;

    protected $fillable = [
        'id_viaje',
        'tipo_reserva',
        'proveedor',
        'codigo_reserva',
        'origen',
        'destino',
        'fecha_inicio',
        'fecha_fin',
        'estado',
        'id_operador',
        'id_experiencia',
    ];

    protected $casts = [
        'fecha_inicio' => 'datetime',
        'fecha_fin' => 'datetime',
    ];

    public function viaje()
    {
        return $this->belongsTo(Viaje::class, 'id_viaje', 'id_viaje');
    }

    public function experiencia()
    {
        return $this->belongsTo(Experiencia::class, 'id_experiencia', 'id_experiencia');
    }
}
