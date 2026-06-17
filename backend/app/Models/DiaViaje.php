<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiaViaje extends Model
{
    protected $table = 'Dias_Viaje';

    protected $primaryKey = 'id_dia';

    public $timestamps = false;

    protected $fillable = [
        'id_viaje',
        'numero_dia',
        'fecha',
        'titulo',
        'notas',
    ];

    protected $casts = [
        'fecha' => 'date',
    ];

    public function viaje()
    {
        return $this->belongsTo(Viaje::class, 'id_viaje', 'id_viaje');
    }

    public function eventos()
    {
        return $this->hasMany(Evento::class, 'id_dia', 'id_dia');
    }
}
