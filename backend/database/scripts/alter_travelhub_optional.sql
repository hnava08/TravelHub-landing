-- Opcional: columnas para RF horarios, disponibilidad y reservas de experiencias (SQL Server)
IF COL_LENGTH('dbo.Atractivos', 'horario_apertura') IS NULL
BEGIN
    ALTER TABLE dbo.Atractivos ADD horario_apertura VARCHAR(10) NULL;
    ALTER TABLE dbo.Atractivos ADD horario_cierre VARCHAR(10) NULL;
END
GO
IF COL_LENGTH('dbo.Experiencias', 'disponibilidad') IS NULL
BEGIN
    ALTER TABLE dbo.Experiencias ADD disponibilidad VARCHAR(200) NULL;
END
GO
IF COL_LENGTH('dbo.Experiencias', 'enlace_reserva') IS NULL
BEGIN
    ALTER TABLE dbo.Experiencias ADD enlace_reserva VARCHAR(300) NULL;
END
GO
IF COL_LENGTH('dbo.Reservas', 'id_experiencia') IS NULL
BEGIN
    ALTER TABLE dbo.Reservas ADD id_experiencia INT NULL;

    IF NOT EXISTS (
        SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Reservas_Experiencias'
    )
    BEGIN
        ALTER TABLE dbo.Reservas
            ADD CONSTRAINT FK_Reservas_Experiencias
            FOREIGN KEY (id_experiencia) REFERENCES dbo.Experiencias(id_experiencia);
    END
END
GO
