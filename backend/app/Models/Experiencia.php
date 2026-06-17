<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Experiencia extends Model
{
    protected $table = 'Experiencias';

    protected $primaryKey = 'id_experiencia';

    public $timestamps = false;

    protected $fillable = [
        'id_operador',
        'id_atractivo',
        'nombre',
        'descripcion',
        'precio',
        'duracion_minutos',
        'enlace_reserva',
        'cupo_maximo',
        'disponibilidad',
        'activo',
    ];

    protected $casts = [
        'precio' => 'decimal:2',
        'activo' => 'boolean',
    ];

    public function atractivo()
    {
        return $this->belongsTo(Atractivo::class, 'id_atractivo', 'id_atractivo');
    }
}
