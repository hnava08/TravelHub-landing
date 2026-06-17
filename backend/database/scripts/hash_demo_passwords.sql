-- Convierte contraseñas demo en texto plano a bcrypt (1234)
-- Ejecutar una sola vez en SSMS si prefieres corregir la BD directamente.

USE TravelHub;
GO

UPDATE Usuarios
SET contrasena = '$2y$10$ebTMZnJQleNMSL0HFmRkceMBSZc9ccg0CWzNF9CeOns8Ebi.evTQa'
WHERE contrasena = '1234'
   OR contrasena NOT LIKE '$2y$%';
GO
