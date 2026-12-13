# Catálogo de Muestras Planetarias

Servidor en **NestJS** para una base científica de exploración planetaria. Cataloga muestras geológicas y anomalías biológicas halladas en distintos sectores del planeta.

Expone:

- una **API REST** en `/api/muestras`,
- una **API GraphQL** en `/graphql` (con GraphiQL para probarla en el navegador),
- una **interfaz web** en `/` que usa esas APIs.

## 🌐 Demo en línea

| Qué | URL |
| --- | --- |
| Interfaz web | https://catalogo-muestras-api-production.up.railway.app |
| API REST | https://catalogo-muestras-api-production.up.railway.app/api/muestras |
| API GraphQL + GraphiQL | https://catalogo-muestras-api-production.up.railway.app/graphql |

> Los datos se guardan en memoria: al reiniciarse el servidor vuelven las 3 muestras de ejemplo.

> Taller 3 — Tópicos Especiales de Programación (UCAB, NRC 15654).
> Temas: Programación Orientada a Aspectos, GitFlow y Clean Code.

## Integrantes

| Nombre | Cédula |
| ------ | ------ |
| Sebastián Armas | 31.212.701 |
| Aaron Zarraga | 31.867.135 |
| Carlos La Verde | 31.985.243 |

------ | ----------------- |
| _Completar_ | _Completar_ |
| _Completar_ | _Completar_ |
| _Completar_ | _Completar_ |
| _Completar_ | _Completar_ |

---

## Requisitos

- Node.js **22 o superior**
- npm 10 o superior

## Instalación y ejecución

```bash
git clone <url-del-repositorio>
cd catalogo-muestras-api
npm install
cp .env.example .env          # opcional: cambia el puerto o la carpeta de logs
npm run start:dev             # modo desarrollo (se recarga al guardar)
```

Al arrancar, la consola muestra las tres direcciones:

| Qué | Dirección |
| --- | --------- |
| Interfaz web | http://localhost:3000 |
| API REST | http://localhost:3000/api/muestras |
| API GraphQL + GraphiQL | http://localhost:3000/graphql |

Para producción:

```bash
npm run build
npm run start:prod
```

### Despliegue en la web (Railway)

El servidor está desplegado en **Railway** a partir de la rama `main`: https://catalogo-muestras-api-production.up.railway.app La configuración está en [`railway.json`](railway.json):

- **Build:** `npm run build` (Railway instala las dependencias con `npm ci`).
- **Arranque:** `npm run start:prod`.
- **Health check:** `/`.
- **Node:** versión 24 (archivo [`.node-version`](.node-version)).

Railway asigna el `PORT` automáticamente y vuelve a desplegar con cada push a `main`.

Para desplegarlo en otra cuenta: en Railway elige **New → GitHub Repository**, selecciona este repo y, en *Settings → Networking*, usa **Generate Domain**.

> El repo también incluye [`render.yaml`](render.yaml) por si se prefiere Render (su plan gratuito pide registrar una tarjeta).

### Variables de entorno

| Variable | Valor por defecto | Para qué sirve |
| -------- | ----------------- | -------------- |
| `PORT` | `3000` | Puerto HTTP del servidor |
| `LOG_DIR` | `logs` | Carpeta donde se escribe `app.log` |

El archivo `.env` **no** se sube al repositorio; `.env.example` sirve de plantilla.

### Scripts

| Comando | Qué hace |
| ------- | -------- |
| `npm run start:dev` | Levanta el servidor en modo desarrollo |
| `npm run build` | Compila a `dist/` |
| `npm run start:prod` | Ejecuta la versión compilada |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:e2e` | Pruebas de punta a punta de REST y GraphQL |
| `npm run lint` | Revisión estática con oxlint |
| `npm run format` | Formato con Prettier |

---

## Modelo de datos: `Muestra`

| Campo | Tipo | Notas |
| ----- | ---- | ----- |
| `id` | UUID | Lo genera el servidor |
| `titulo` | texto | Obligatorio, máximo 120 caracteres |
| `descripcion` | texto | Obligatorio, máximo 2000 caracteres |
| `estado` | enum | `Quarantined`, `Scanning`, `Cataloged`, `Decommissioned`. Si no se envía al crear: `Quarantined` |
| `propiedades` | lista de enum | `Radioactive`, `Organic`, `Crystalline`, `Volatile`. Sin repetidos; puede estar vacía |
| `fechaRecoleccion` | fecha ISO 8601 | Obligatoria, no puede estar en el futuro |
| `sector` | enum | `CRATER_NORTE` (Cráter Norte), `SUBSUELO_ALPHA` (Subsuelo Alpha), `ZONA_ABISAL` (Zona Abisal) |
| `creadoEn` | fecha | Lo asigna el servidor |
| `actualizadoEn` | fecha | Lo asigna el servidor en cada edición |

Los datos se guardan **en memoria**: el servidor arranca con 3 muestras de ejemplo y se reinicia al detenerlo. Toda la persistencia está en `MuestrasRepository`; para usar una base de datos solo hay que cambiar esa clase.

---

## API REST

Base: `http://localhost:3000/api/muestras`

| Método | Ruta | Descripción | Respuesta |
| ------ | ---- | ----------- | --------- |
| `GET` | `/api/muestras` | Lista muestras. Filtros opcionales: `estado`, `sector`, `propiedad`, `texto` | 200 |
| `GET` | `/api/muestras/opciones` | Valores permitidos de estado, propiedades y sector | 200 |
| `GET` | `/api/muestras/:id` | Obtiene una muestra | 200, 400 (id no es UUID), 404 |
| `POST` | `/api/muestras` | Registra una muestra | 201, 400 |
| `PATCH` | `/api/muestras/:id` | Edita solo los campos enviados | 200, 400, 404 |
| `DELETE` | `/api/muestras/:id` | Elimina la muestra y la devuelve | 200, 404 |

### Formato de las respuestas

Toda respuesta exitosa:

```json
{ "ok": true, "data": { "...": "..." }, "timestamp": "2026-12-13T15:00:00.000Z" }
```

Todo error:

```json
{
  "ok": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["El título es obligatorio", "El sector debe ser uno de: CRATER_NORTE, SUBSUELO_ALPHA, ZONA_ABISAL"],
  "path": "/api/muestras",
  "timestamp": "2026-12-13T15:00:00.000Z"
}
```

Cada respuesta trae el header `X-Request-Id`, el mismo identificador que aparece en el log de esa petición.

### Ejemplos

```bash
# Listar las muestras orgánicas de la Zona Abisal
curl "http://localhost:3000/api/muestras?sector=ZONA_ABISAL&propiedad=Organic"

# Registrar una muestra
curl -X POST http://localhost:3000/api/muestras \
  -H "Content-Type: application/json" \
  -d '{
        "titulo": "Geoda hueca",
        "descripcion": "Roca con cavidad interior cubierta de cristales",
        "propiedades": ["Crystalline"],
        "fechaRecoleccion": "2026-12-10T12:00:00Z",
        "sector": "SUBSUELO_ALPHA"
      }'

# Cambiar solo el estado
curl -X PATCH http://localhost:3000/api/muestras/<id> \
  -H "Content-Type: application/json" \
  -d '{ "estado": "Cataloged" }'

# Eliminar
curl -X DELETE http://localhost:3000/api/muestras/<id>
```

---

## API GraphQL

Endpoint: `http://localhost:3000/graphql`. Al abrirlo en el navegador aparece **GraphiQL** para escribir y probar consultas. El esquema completo está en [`schema.gql`](schema.gql); se genera solo a partir de las clases (enfoque *code-first*).

| Operación | Tipo | Descripción |
| --------- | ---- | ----------- |
| `muestras(filtro: FiltroMuestrasInput)` | Query | Lista muestras, con filtros opcionales |
| `muestra(id: ID!)` | Query | Obtiene una muestra |
| `crearMuestra(datos: CrearMuestraInput!)` | Mutation | Registra una muestra |
| `actualizarMuestra(id: ID!, datos: ActualizarMuestraInput!)` | Mutation | Edita los campos enviados |
| `eliminarMuestra(id: ID!)` | Mutation | Elimina la muestra y la devuelve |

### Ejemplos

```graphql
query {
  muestras(filtro: { estado: Quarantined, sector: ZONA_ABISAL }) {
    id
    titulo
    propiedades
    fechaRecoleccion
  }
}
```

```graphql
mutation {
  crearMuestra(
    datos: {
      titulo: "Gas verde"
      descripcion: "Nube volátil con trazas orgánicas"
      propiedades: [Volatile, Organic]
      fechaRecoleccion: "2026-12-11T08:00:00Z"
      sector: CRATER_NORTE
    }
  ) {
    id
    estado
  }
}
```

```graphql
mutation {
  actualizarMuestra(id: "<id>", datos: { estado: Scanning }) {
    id
    estado
    actualizadoEn
  }
}
```

```graphql
mutation {
  eliminarMuestra(id: "<id>") {
    id
    titulo
  }
}
```

Los errores llegan en `errors[].extensions.code` con un código legible: `NOT_FOUND`, `BAD_REQUEST` (con la lista en `extensions.detalles`), etc. No se exponen stack traces.

---

## Interfaz web

En `http://localhost:3000` (archivos en [`public/`](public)) se puede:

- ver las muestras y filtrarlas por texto, estado, sector y propiedad;
- registrar una muestra nueva, editarla o eliminarla (con confirmación de doble clic);
- escribir y ejecutar consultas GraphQL en el panel "Probar GraphQL".

Usa HTML, CSS y JavaScript sin frameworks, y se adapta al tema claro u oscuro del sistema.

---

## Programación Orientada a Aspectos (AOP)

Las tareas que atraviesan toda la aplicación (*cross-cutting concerns*), como el logging, la auditoría, el formato de respuesta y el manejo de errores, no están escritas dentro de los controladores ni de los resolvers. Cada una vive en un **aspecto** de NestJS (interceptor o filtro) que se aplica desde fuera. Así, el controlador REST y el resolver GraphQL solo llaman al servicio.

| Aspecto | Archivo | Se aplica a | Qué hace |
| ------- | ------- | ----------- | -------- |
| Logging | `src/common/interceptors/logging.interceptor.ts` | Global (REST y GraphQL) | Registra cada petición con método, ruta, estado y duración. En GraphQL registra la operación y si falló |
| Auditoría | `src/common/interceptors/auditoria.interceptor.ts` + `src/common/decorators/auditar.decorator.ts` | Global, pero solo actúa en métodos marcados con `@Auditar('ACCION')` | Deja constancia de cada creación, edición y eliminación, con el id y la API usada |
| Respuesta estándar | `src/common/interceptors/respuesta-estandar.interceptor.ts` | Solo el controlador REST (`@UseInterceptors`) | Envuelve la respuesta en `{ ok, data, timestamp }` |
| Manejo de errores | `src/common/filters/http-exception.filter.ts` | Global | Da a los errores REST la forma `{ ok: false, ... }` y los registra; en GraphQL los convierte en errores con código legible |
| Validación | `ValidationPipe` en `src/app.module.ts` | Global | Valida la entrada con los decoradores de los DTOs (las mismas reglas en REST y GraphQL) |

Ejemplo: así se ve un método del controlador. El log de la petición, la auditoría, el formato de la respuesta y los errores los ponen los aspectos:

```ts
@Post()
@Auditar('CREAR_MUESTRA')
crear(@Body() datos: CrearMuestraInput): Muestra {
  return this.muestrasService.crear(datos);
}
```

---

## Logs

El logger `AppLogger` (`src/common/logger/app-logger.ts`) extiende el `ConsoleLogger` de Nest. Escribe en la consola, con colores, y además en el archivo `logs/app.log`:

```text
2026-12-13T15:39:23.770Z [LOG] [MuestrasService] Catálogo inicializado con 3 muestras de ejemplo
2026-12-13T15:40:02.114Z [LOG] [HTTP] [076aeac1] POST /api/muestras -> 201 (6 ms)
2026-12-13T15:40:02.113Z [LOG] [Auditoria] CREAR_MUESTRA id=4c4262da-... vía rest
2026-12-13T15:40:10.802Z [WARN] [Errores] POST /api/muestras: El título es obligatorio
2026-12-13T15:40:10.803Z [WARN] [HTTP] [0f393bd9] POST /api/muestras -> 400 (5 ms)
2026-12-13T15:40:15.887Z [WARN] [GraphQL] mutation eliminarMuestra -> ERROR "No existe una muestra con id ..." (1 ms)
```

| Nivel | Cuándo |
| ----- | ------ |
| `LOG` | Peticiones exitosas, auditoría, arranque |
| `WARN` | Errores del cliente (4xx) y errores de GraphQL |
| `ERROR` | Errores del servidor (5xx), con stack trace |

La carpeta `logs/` está en `.gitignore`.

---

## Estructura del proyecto

```text
src/
├── main.ts                          # Arranque: logger, interfaz estática, puerto
├── app.module.ts                    # Módulo raíz: GraphQL y aspectos globales
├── common/                          # Código transversal (AOP)
│   ├── decorators/auditar.decorator.ts
│   ├── filters/http-exception.filter.ts
│   ├── interceptors/
│   │   ├── auditoria.interceptor.ts
│   │   ├── logging.interceptor.ts
│   │   └── respuesta-estandar.interceptor.ts
│   └── logger/app-logger.ts
└── muestras/                        # Módulo de funcionalidad
    ├── dto/                         # Entrada validada (REST y GraphQL)
    ├── entities/muestra.entity.ts   # Modelo y tipo GraphQL
    ├── enums/                       # Estado, propiedades y sector
    ├── muestras.controller.ts       # API REST
    ├── muestras.resolver.ts         # API GraphQL
    ├── muestras.service.ts          # Reglas de negocio
    ├── muestras.repository.ts       # Almacenamiento en memoria
    └── muestras.seed.ts             # Datos de ejemplo
public/                              # Interfaz web
test/                                # Pruebas e2e de REST y GraphQL
schema.gql                           # Esquema GraphQL generado
```

Decisiones de Clean Code:

- **Una responsabilidad por clase**: el controlador y el resolver solo traducen la petición, el servicio tiene las reglas y el repositorio guarda los datos.
- **Un solo servicio para las dos APIs**: REST y GraphQL no pueden comportarse distinto.
- **Mismos DTOs en REST y GraphQL**: las reglas de validación se escriben una sola vez.
- **Nombres descriptivos en español** y **JSDoc** en cada clase y método público.
- **Sin efectos colaterales**: el repositorio devuelve copias, así nadie modifica un registro guardado por accidente.

---

## Pruebas

```bash
npm test          # 10 pruebas unitarias (servicio e interceptor de auditoría)
npm run test:e2e  # 9 pruebas de punta a punta (REST y GraphQL)
```

Cubren el CRUD completo por ambas APIs, los filtros, la validación (campos vacíos, enums inválidos, fechas futuras, campos no permitidos), los ids inválidos o inexistentes, y que editar sin enviar un campo no lo borra.

---

## Flujo de trabajo: GitFlow

| Rama | Uso |
| ---- | --- |
| `main` | Código entregado. **Es la rama que se corrige.** Solo recibe merges de `release/*` y `hotfix/*` |
| `develop` | Integración. Aquí se juntan las funcionalidades terminadas |
| `feature/<nombre>` | Una funcionalidad nueva. Sale de `develop` y vuelve a `develop` |
| `bugfix/<nombre>` | Corrección de algo que está en `develop` |
| `release/<versión>` | Preparación de una entrega. Sale de `develop`, se fusiona en `main` (con tag) y de vuelta en `develop` |
| `hotfix/<nombre>` | Corrección urgente de `main` |

Pasos para una funcionalidad nueva:

```bash
git checkout develop
git checkout -b feature/mi-cambio
# ...commits pequeños...
git checkout develop
git merge --no-ff feature/mi-cambio
```

Para publicar una versión:

```bash
git checkout -b release/1.1.0 develop
# ajustar versión en package.json, últimos detalles
git checkout main    && git merge --no-ff release/1.1.0 && git tag v1.1.0
git checkout develop && git merge --no-ff release/1.1.0
```

Los mensajes de commit siguen [Conventional Commits](https://www.conventionalcommits.org/): `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`.
