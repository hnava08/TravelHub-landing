<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Viaje extends Model
{
    protected $table = 'Viajes';

    protected $primaryKey = 'id_viaje';

    public $timestamps = false;

    protected $fillable = [
        'id_usuario',
        'nombre_viaje',
        'destino',
        'descripcion',
        'fecha_inicio',
        'fecha_fin',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date',
    ];

    public function propietario()
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }

    public function dias()
    {
        return $this->hasMany(DiaViaje::class, 'id_viaje', 'id_viaje')
            ->orderBy('numero_dia');
    }

    public function eventos()
    {
        return $this->hasMany(Evento::class, 'id_viaje', 'id_viaje');
    }

    public function reservas()
    {
        return $this->hasMany(Reserva::class, 'id_viaje', 'id_viaje');
    }

    public function colaboradores()
    {
        return $this->belongsToMany(
            Usuario::class,
            'Viajes_Usuarios',
            'id_viaje',
            'id_usuario'
        )->withPivot('rol');
    }
}
