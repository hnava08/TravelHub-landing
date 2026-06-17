# TravelHub API — Laravel + SQL Server

Backend del SaaS TravelHub. Conecta con la base de datos **TravelHub** en SQL Server (LocalDB).

## Requisitos

- PHP 8.3+ (Laragon)
- Extensiones `pdo_sqlsrv` y `sqlsrv` habilitadas
- SQL Server LocalDB con la BD `TravelHub`
- Composer

## Instalación

```bash
cd TravelHub-api
composer install
cp .env.example .env   # si hace falta
php artisan key:generate
php artisan migrate    # crea personal_access_tokens
php artisan serve
```

API en: **http://localhost:8000**

## Base de datos (.env)

```env
DB_CONNECTION=sqlsrv
DB_HOST=(localdb)\MSSQLLocalDB
DB_DATABASE=TravelHub
DB_TRUST_SERVER_CERTIFICATE=true
FRONTEND_URL=http://localhost:5173
```

## Endpoints principales

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/health` | No | Estado del API |
| POST | `/api/auth/register` | No | Registro |
| POST | `/api/auth/login` | No | Login → token |
| POST | `/api/auth/logout` | Sí | Cerrar sesión |
| GET | `/api/auth/me` | Sí | Usuario actual |
| GET | `/api/dashboard` | Sí | Panel resumen |
| GET/POST | `/api/viajes` | Sí | Listar / crear viajes |
| GET/PUT/DELETE | `/api/viajes/{id}` | Sí | Ver / editar / eliminar |
| GET | `/api/atractivos` | Sí | Catálogo (filtros: categoria, zona, buscar) |

### Login (ejemplo)

```json
POST /api/auth/login
{ "correo": "mauricio@gmail.com", "contrasena": "1234" }
```

Respuesta incluye `token` para usar en header:

```
Authorization: Bearer {token}
```

## Integrantes

Harold Chuvé · Victor Manrique · Mauricio Urioste — UNIVALLE Santa Cruz
