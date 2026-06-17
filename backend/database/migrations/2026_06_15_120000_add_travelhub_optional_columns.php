<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('Atractivos') && ! Schema::hasColumn('Atractivos', 'horario_apertura')) {
            Schema::table('Atractivos', function (Blueprint $table) {
                $table->string('horario_apertura', 10)->nullable();
                $table->string('horario_cierre', 10)->nullable();
            });
        }

        if (Schema::hasTable('Experiencias') && ! Schema::hasColumn('Experiencias', 'disponibilidad')) {
            Schema::table('Experiencias', function (Blueprint $table) {
                $table->string('disponibilidad', 200)->nullable();
            });
        }

        if (Schema::hasTable('Experiencias') && ! Schema::hasColumn('Experiencias', 'enlace_reserva')) {
            Schema::table('Experiencias', function (Blueprint $table) {
                $table->string('enlace_reserva', 300)->nullable();
            });
        }

        if (Schema::hasTable('Reservas') && ! Schema::hasColumn('Reservas', 'id_experiencia')) {
            Schema::table('Reservas', function (Blueprint $table) {
                $table->unsignedInteger('id_experiencia')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('Atractivos', 'horario_apertura')) {
            Schema::table('Atractivos', function (Blueprint $table) {
                $table->dropColumn(['horario_apertura', 'horario_cierre']);
            });
        }

        if (Schema::hasColumn('Experiencias', 'disponibilidad')) {
            Schema::table('Experiencias', function (Blueprint $table) {
                $table->dropColumn('disponibilidad');
            });
        }
    }
};
