# TravelHub — Monorepo (Frontend + Backend)

Proyecto SaaS de itinerarios turísticos — Programación Web II · UNIVALLE Santa Cruz.

## Estructura

```
TravelHub/
├── src/              React — landing + auth + dashboard
├── public/           Assets estáticos
├── backend/          Laravel API + SQL Server
├── package.json      Frontend (Vite)
└── README.md
```

## Requisitos

- Node.js 20+
- PHP 8.3 + Composer (Laragon)
- Extensiones PHP: `pdo_sqlsrv`, `sqlsrv`
- SQL Server LocalDB con BD **TravelHub**

## Cómo ejecutar

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env   # si hace falta
php artisan key:generate
php artisan migrate
php artisan serve
```

API: **http://localhost:8000**

### 2. Frontend (React)

```bash
# Desde la raíz TravelHub/
npm install
cp .env.example .env
npm run dev
```

App: **http://localhost:5173**

## Rutas de la app

| Ruta | Descripción |
|------|-------------|
| `/` | Landing page |
| `/login` | Iniciar sesión → Laravel API |
| `/registro` | Crear cuenta → Laravel API |
| `/app` | Panel de control (requiere login) |
| `/app/viajes` | Gestión de viajes e itinerarios |
| `/app/atractivos` | Catálogo de atractivos |
| `/app/experiencias` | Experiencias de operadores |
| `/app/reservas` | Reservas vinculadas a viajes |
| `/app/rutas` | Rutas temáticas (DMO) |
| `#contacto` | Formulario de leads en landing |

## Demo login

- Correo: `mauricio@gmail.com`
- Contraseña: `1234`

> La contraseña en BD debe estar hasheada con bcrypt. Si el login falla, ejecuta en SQL Server:
> `UPDATE Usuarios SET contrasena = '$2y$10$ebTMZnJQleNMSL0HFmRkceMBSZc9ccg0CWzNF9CeOns8Ebi.evTQa' WHERE correo = 'mauricio@gmail.com';`
> (equivale a `1234`)

## Autenticación (sesión)

- **Backend:** Laravel **Sanctum** — tokens Bearer almacenados en `personal_access_tokens` (sesión nativa del framework para API SPA).
- **Frontend:** token en `localStorage`, enviado como `Authorization: Bearer …` en cada petición.
- **Validación:** al cargar la app se llama `GET /auth/me`; si el token expiró o es inválido, se cierra la sesión.
- **Expiración:** configurable con `SANCTUM_TOKEN_EXPIRATION` (minutos, por defecto 7 días).

El enunciado del curso acepta **JWT o sesiones nativas del framework**; Sanctum cumple la segunda opción (no es JWT, pero es el estándar de Laravel para APIs).

## Base de datos

- Motor: **SQL Server** (LocalDB `(localdb)\MSSQLLocalDB`, base `TravelHub`).
- No se usa SQLite ni archivos planos para datos del SaaS.

## Integrantes

Harold Chuvé · Victor Manrique · Mauricio Urioste
