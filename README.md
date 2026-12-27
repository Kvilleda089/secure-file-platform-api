# Secure File Platform - API

API para gestionar archivos de forma segura, con acceso según rol y área.

**Stack:** NestJS 11 (CQRS), Prisma 7, PostgreSQL 16 y Docker.

**Ambiente de pruebas:** https://secure-files-kv.westus3.cloudapp.azure.com

## Requisitos

- Node.js 22
- Docker Desktop

## Instalación local

```bash
npm ci
cp .env.example .env          # completar los valores
docker compose up -d          # PostgreSQL
npx prisma generate
npx prisma migrate deploy     # tablas y datos de prueba
npm run start:dev
```

## Variables de entorno

| Variable | Descripción | Por defecto |
|---|---|---|
| `NODE_ENV` | `development`, `test` o `production` | `development` |
| `PORT` | Puerto de la API | `3000` |
| `LOG_LEVEL` | Nivel de logs | `info` |
| `DATABASE_URL` | Conexión a PostgreSQL | obligatoria |
| `CORS_ORIGINS` | Orígenes permitidos | obligatoria |
| `STORAGE_PATH` | Carpeta de archivos | `./storage` |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Base de datos en Docker | - |
| `DOMAIN` | Dominio público que usa Caddy (solo producción) | `localhost` |

## Arquitectura

### Contexto

![Diagrama de contexto](docs/Diagrama%20contexto.png)

### Contenedores

![Diagrama de contenedores](docs/Diagrama%20contenedores.png)

### Componentes del backend

![Diagrama de componentes](docs/Diagrama%20componentes.png)

Las flechas continuas muestran el recorrido de la petición y las punteadas, la consulta a las reglas de permisos.

### Despliegue

![Diagrama de despliegue](docs/Diagrama%20Despliegue.png)

Las flechas indican comunicación entre servicios y las líneas sin flecha, volúmenes montados.

### Secuencia: inicio de sesión

![Secuencia de inicio de sesión](docs/Diagrama%20Secuencia%20Login.png)

### Secuencia: descarga con validación de permisos

![Secuencia de descarga](docs/Diagrama%20Secuencia%20Descarga.png)

### Modelo de datos

![Diagrama entidad-relación](docs/Diagrama%20ER.png)

## Ejecución con contenedores

Crear `.env.prod` con `POSTGRES_USER`, `POSTGRES_PASSWORD` (solo letras y números), `POSTGRES_DB`, `CORS_ORIGINS` y `DOMAIN`.

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

La API queda en `http://localhost:3009`. En producción debe publicarse con HTTPS, porque la cookie de sesión es `Secure`.

El contenedor `web` se despliega desde el repositorio `secure-file-platform-web`.

## Usuarios de prueba

Datos ficticios. Las contraseñas se entregan en documentación del proyecto.

| Usuario | Rol |
|---|---|
| `admin@example.com` | Administrador |
| `gerente@example.com` | Gerente (gestiona Finanzas) |
| `jefe.finanzas@example.com` | Jefe de área |
| `estandar.finanzas@example.com` | Estándar |
| `estandar.operaciones@example.com` | Estándar |

## Permisos

| Rol | Ver y descargar | Eliminar | Historial |
|---|---|---|---|
| Estándar | Propios | Propios | No |
| Jefe de área | Propios y de estándar de su área | Propios | No |
| Gerente | Propios y de las áreas que gestiona | Propios y de sus áreas | Propio y de sus áreas |
| Administrador | Todos | Todos | Todo |

Todos pueden subir archivos. Solo el administrador gestiona usuarios, áreas y roles.

## Endpoints

En el ambiente de pruebas, las rutas llevan el prefijo `/api` (por ejemplo, `/api/health`).

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Iniciar sesión (`identifier`, `password`) |
| POST | `/auth/logout` | Cerrar sesión |
| GET | `/auth/me` | Usuario actual |
| POST | `/files` | Subir archivo (campo `file`) |
| GET | `/files` | Listar (`page`, `limit`, `search`) |
| GET | `/files/:id/view` | Ver archivo |
| GET | `/files/:id/download` | Descargar archivo |
| DELETE | `/files/:id` | Eliminar (borrado lógico) |
| GET | `/audit-logs` | Historial (`page`, `limit`, `action`) |
| GET, POST, PATCH | `/users`, `/areas`, `/roles` | Administración |
| GET | `/health` | Estado de base de datos y almacenamiento |

## Archivos permitidos

PDF, PNG, JPG/JPEG, DOCX y XLSX, con un máximo de 20 MB. El servidor valida que la extensión coincida con el contenido.

## Seguridad

- Contraseñas con argon2.
- Sesión en cookie `HttpOnly` y `SameSite=Strict`, con duración de 8 horas.
- Bloqueo tras 5 intentos fallidos por correo e IP durante 30 minutos.
- Cabeceras de seguridad con Helmet.
- Auditoría de accesos y operaciones sobre archivos.

## Pruebas

```bash
npm test              # unitarias
npm run test:e2e      # permisos por rol (requiere la base de datos)
npm run test:cov      # cobertura
```

## Flujo de ramas

`feature/*` → `develop` → `quality-assurance` → `master`

- El CI se ejecuta en cada Pull Request hacia `develop`, `quality-assurance` y `master`.
- Al integrar en `master`, se vuelve a ejecutar el CI y, solo si todo pasa, el CD despliega en Azure.

## Supuestos

- Visualizar un archivo se registra en auditoría como descarga.
- Desactivar un área no impide que sus usuarios sigan subiendo archivos.