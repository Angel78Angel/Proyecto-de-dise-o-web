# VARK + Personalidad

Aplicacion Node.js + Express + Prisma para aplicar tests VARK y Personalidad, registrar alumnos, consultar resultados, administrar catalogos y generar datos para reportes.

## Stack

- Backend: Node.js, Express, JWT, bcryptjs.
- ORM: Prisma con SQL Server.
- Frontend: HTML, CSS y JavaScript en `public`.
- Graficas: Chart.js.

## Configuracion

1. Crea la base con el SQL entregado para `VARK_Personalidad`.
2. Revisa `.env`:

```env
PORT=3000
JWT_SECRET=cambia_este_secreto_en_produccion
JWT_EXPIRES_IN=8h
BCRYPT_ROUNDS=10
DATABASE_URL="sqlserver://LAPTOP-MSP9LRN3:1433;database=VARK_Personalidad;user=sa;password=2002;encrypt=true;trustServerCertificate=true"
```

3. Genera el cliente Prisma:

```bash
npm run prisma:generate
```

4. Comprueba que SQL Server ya esta encendido y accesible:

```bash
npm run db:check
```

5. Si la conexion esta correcta, sincroniza/siembra datos cuando haga falta:

```bash
npm run prisma:db-pull
npm run seed
```

El seed crea un administrador inicial y preguntas de ejemplo:

- Correo: `admin@vark.local`
- Password: `Admin@2026`

## Ejecutar

```bash
npm run dev
```

Abre:

- Sitio publico: `http://localhost:3000`
- Panel admin: `http://localhost:3000/admin/`

El servidor usa `app.use(express.static("public"));`.

## API principal

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/admin/login`
- `GET /api/auth/me`
- `GET|POST|PUT|DELETE /api/usuarios`
- `GET|POST|PUT|DELETE /api/grupos`
- `PUT /api/grupos/:id/usuarios`
- `GET|POST|PUT|DELETE /api/vark/preguntas`
- `POST /api/vark/responder`
- `GET|POST|PUT|DELETE /api/vark/respuestas`
- `GET|POST|PUT|DELETE /api/vark/resultados`
- `GET|POST|PUT|DELETE /api/personalidad/preguntas`
- `POST /api/personalidad/responder`
- `GET|POST|PUT|DELETE /api/personalidad/respuestas`
- `GET|POST|PUT|DELETE /api/personalidad/resultados`
- `GET /api/resultados`
- `GET /api/resultados/mios`
- `GET /api/resultados/reportes`
- `GET /api/dashboard`
- `POST|GET|PUT|DELETE /api/contacto`

Las rutas de CRUD administrativo requieren token JWT con `TipoUsuario = ADMIN`. Los alumnos pueden responder tests y consultar sus propios resultados.
