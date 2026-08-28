# PruebaFinaciera — Checkout SPA con pasarela de pagos (Sandbox)

Proyecto fullstack de demostración: una SPA en React (con Redux) que permite
seleccionar un producto, ingresar datos de envío y pagar con tarjeta de crédito
a través de una pasarela de pagos en modo sandbox. El backend es una API REST en
NestJS con arquitectura hexagonal.

## Stack

- **Backend**: NestJS 11, TypeScript, arquitectura hexagonal
  (`domain` / `application` / `infrastructure` / `presentation`), Jest.
- **Frontend**: React 18 + TypeScript + Vite, Redux Toolkit, CSS plano.
- **Pasarela**: adaptador `PaymentSandboxGateway` (HTTP a la API de sandbox) con
  un `FakePaymentGateway` offline para desarrollo.

## Puertos

- Backend: http://localhost:3000  (Swagger: http://localhost:3000/docs)
- Frontend: http://localhost:5173

## Cómo correr

### Backend

```bash
cd backend
npm install
npm run start:dev      # o: npm run build && npm run start
```

Swagger UI disponible en `/docs`.

Variables de entorno (`.env` en `backend/` o en el entorno de despliegue):

- `PAYMENT_API_URL` — URL base de la API de la pasarela en modo sandbox.
  **Requerida para activar la integración real.** Si no se define junto con las
  otras tres, el backend cae automáticamente al `FakePaymentGateway` offline.
- `PAYMENT_PUBLIC_KEY` — llave pública (autentica la tokenización de la tarjeta
  y el poll de estado de la transacción).
- `PAYMENT_PRIVATE_KEY` — llave privada (autentica la creación de la transacción).
- `PAYMENT_INTEGRITY_SECRET` — secreto para la firma de integridad SHA-256
  (`reference + amount_in_cents + currency + secret`).
- `PAYMENT_ACCEPTANCE_TOKEN` — opcional; si se omite, el backend lo resuelve
  dinámicamente desde `/merchants/{publicKey}` en cada pago.
- `CORS_ORIGIN` — origen del frontend (default `http://localhost:5173`).
- `DATABASE_URL` — ver sección Persistencia.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## API (resumen)

| Método | Ruta                      | Descripción                                          |
| ------ | ------------------------- | ---------------------------------------------------- |
| POST   | `/api/checkout/quote`     | Calcula base fee + delivery fee + total (cotización).|
| POST   | `/api/checkout`           | Procesa el pago (idempotente vía header `Idempotency-Key`). |
| GET    | `/api/transactions/:id`   | Estado de una transacción.                           |
| GET    | `/api/customers/:id`      | Datos del cliente.                                   |
| GET    | `/api/deliveries/:id`     | Datos de envío.                                      |
| GET    | `/api/products/:id`        | Producto por id (incluye stock actual).             |

Swagger/OpenAPI completo: `http://localhost:3000/docs`
(o `/docs-json` para el JSON crudo). Postman: importar la colección desde ese JSON.

## Modelo de datos

- **Product**: `id, name, price, stock, image, description`.
- **Customer**: `id, fullName, email, phone, address{city, line1, postalCode}`.
- **Transaction**: `id, reference, status(APPROVED|DECLINED|ERROR|PENDING),
  subtotal, baseFee, deliveryFee, total, customerEmail, paymentReference`.
- **Delivery**: `id, transactionId, carrier, estimatedDays, cost, address`.
- **Quote**: `baseFee, deliveryFee, total`.

## Arquitectura

Hexagonal estricta: `domain/` (entidades + puertos), `application/`
(casos de uso + DTOs), `infrastructure/` (repositorios, pasarela de pago,
config), `presentation/` (controladores NestJS). La capa de aplicación no
depende de NestJS.

## Persistencia

El backend soporta dos modos según la variable `DATABASE_URL`:

- **Sin `DATABASE_URL`**: repositorios en memoria (útil para tests y desarrollo
  rápido). Los datos se reinician al reiniciar el proceso.
- **Con `DATABASE_URL`**: repositorios PostgreSQL reales (`Postgres*Repository`)
  sobre un `PgSqlExecutor`. No se guardan datos de tarjeta.

### Docker Compose (servicios)

`docker-compose.yml` levanta Postgres (con el schema y el producto demo
sembrados automáticamente desde `docker/init/01-schema.sql`) y el backend:

```bash
docker-compose up --build
```

Variables relevantes: `DATABASE_URL`, `PAYMENT_API_URL`, `CORS_ORIGIN`.
El `backend/Dockerfile` construye la imagen de la API (multi-stage).

> En el host, Postgres se publica en **`5433`** porque el `5432` suele estar ocupado
> por una instalación local de PostgreSQL. El backend, dentro del container, sigue
> usando `db:5432` en la red interna de docker, así que no hace falta cambiar nada
> para desarrollo. Para conectar herramientas externas al Postgres del docker usar
> `localhost:5433`.

## Tests y cobertura

- **Backend (Jest)**: `cd backend && npm test`. Cobertura: `npx jest --coverage`.
- **Frontend (Jest)**: `cd frontend && npm test`. Cobertura: `npx jest --coverage`.

Resultados verificados en esta entrega:

- **Backend**: 135 tests / 48 suites en verde. Cobertura ≈ **98% statements**,
  **89% branches**, **97% functions**, **98% lines** (supera el 80% exigido).
- **Frontend**: 46 tests en verde.

> El frontend usa Jest (el enunciado oficial lo exige).

## Pruebas end-to-end

Hay dos niveles de e2e, ambos contra el stack real (backend + Postgres en docker).

### Backend (HTTP + Postgres real)

`backend/test/e2e/checkout.e2e.ts` levanta la app NestJS con `Test.createTestingModule`
y la ejerce vía supertest contra el Postgres del docker. Cubre: producto, cotización,
checkout con tarjeta válida (con persistencia verificada por id), rechazo ROP (`422`)
y validación (`400`).

```bash
# requiere el stack arriba: docker-compose up -d (db en 5433)
cd backend
npm run test:e2e
```

### Frontend (flujo de UI real con Playwright)

`frontend/e2e/checkout.spec.ts` maneja Chromium y recorre el flujo completo:
producto → checkout → modal de tarjeta → resumen → confirmar → `APPROVED`.
Playwright levanta el frontend (vite) solo y lo apunta al backend en docker
(vite proxiea `/api` → `localhost:3000`).

### Flujo de pantallas y rutas

El frontend expone rutas navegables para que el usuario pueda usar back/forward del
navegador y compartir URLs del flujo:

| Pantalla | Ruta | Regla de acceso |
| --- | --- | --- |
| Producto | `/` | Siempre disponible. |
| Checkout | `/checkout` | Requiere producto cargado. |
| Resumen | `/summary` | Requiere producto + envío + tarjeta. |
| Resultado final | `/final` | Requiere resultado de checkout. |

Si el usuario intenta abrir una ruta inválida para el estado actual, el frontend
la corrige automáticamente al paso válido más cercano (por ejemplo, `/summary`
sin datos suficientes redirige a `/checkout` o `/`).

```mermaid
sequenceDiagram
    participant U as Usuario
    participant P as Pantalla Producto (/)
    participant C as Pantalla Checkout (/checkout)
    participant S as Pantalla Resumen (/summary)
    participant F as Pantalla Final (/final)
    participant API as Backend API

    U->>P: Abre la app y consulta producto
    P->>API: GET /api/products/:id
    API-->>P: Producto + stock

    alt Hay stock
        U->>P: Continuar al checkout
        P->>C: Navega a /checkout
        U->>C: Completa envío + tarjeta
        C->>S: Navega a /summary
        S->>API: POST /api/checkout/quote
        API-->>S: Base fee + delivery fee + total
        U->>S: Confirmar compra
        S->>API: POST /api/checkout
        API-->>F: Resultado (APPROVED / DECLINED / ERROR)
        S->>F: Navega a /final
    else Sin stock en producto
        P-->>U: Muestra alerta y bloquea checkout
    end

    alt Stock se agota durante el checkout
        API-->>S: 409 PRODUCT_OUT_OF_STOCK
        S-->>U: Muestra error + "Volver a ver el producto"
        U->>P: Regresa a /
    end
```

```bash
# requiere backend + Postgres arriba (docker-compose up -d)
cd frontend
npm install        # ya incluye @playwright/test
npx playwright install chromium
npm run test:e2e
```

## Seguridad

- No se persisten datos de tarjeta en el cliente (el estado de pago se excluye
  del `localStorage`).
- `helmet` + CORS restringido en el backend.
- Idempotencia en el endpoint de checkout.

## Mejoras (bonus del enunciado) — implementadas

- [x] **ROP (Regla de Oro de Pagos)**: validación Luhn de la tarjeta en el backend
  (`application/services/rop.service.ts` + `enforceCardRop`) y total siempre
  recalculado server-side. Tarjeta inválida → `422 CARD_LUHN_INVALID`.
- [x] **Logos VISA / MasterCard** en el modal de pago (`components/CardLogos.tsx`).

## Decisiones de diseño

- Reducción de stock con control de carrera (condición `AND stock >= n` en la
  query; el caso de uso marca `ERROR` si la fila no se afecta).
- Cotización (`quote`) desacoplada del procesamiento para que el Summary muestre
  fees sin crear una transacción.

## Despliegue en AWS

El stack es contenerizable (ver `docker-compose.yml`); para producción en AWS se
recomienda el siguiente despliegue, manteniendo el mismo comportamiento:

1. **Imágenes**: construir `backend/Dockerfile` y `frontend/Dockerfile` y subirlas
   a **Amazon ECR** (`aws ecr create-repository` + `docker push`).
2. **Base de datos**: aprovisionar **Amazon RDS for PostgreSQL** (motor 16). Tomar
   la cadena de conexión y exponerla como `DATABASE_URL` en el backend.
3. **Backend**: correr la imagen en **ECS Fargate** (o EC2) detrás de un **ALB**;
   el contenedor escucha en `:3000`. Configurar las variables de entorno:
   - `DATABASE_URL` → endpoint de RDS.
   - `PAYMENT_API_URL`, `PAYMENT_PUBLIC_KEY`, `PAYMENT_PRIVATE_KEY`,
     `PAYMENT_INTEGRITY_SECRET` → credenciales de la pasarela en sandbox (para
     activar la integración real de pago). Sin ellas, el backend usa el simulador
     offline.
   - `CORS_ORIGIN` → URL pública del frontend (ej. el CloudFront/ALB del SPA).
   - `NODE_ENV=production`.
4. **Frontend**: servir los estáticos (build de Vite) desde **S3 + CloudFront**, o
   como contenedor nginx detrás de un ALB. El `nginx.conf` ya proxiea `/api` al
   backend. Apuntar el SPA al dominio del backend vía `CORS_ORIGIN`.
5. **Escalabilidad/HA**: varias tareas Fargate detrás del ALB; la base de datos
   queda en RDS (Multi-AZ opcional). No se guarda estado de tarjeta en ningún lado.

> Nota de cumplimiento: el enunciado prohíbe el uso de la marca de la pasarela en
> el repositorio. Todo el código y esta documentación usan "pasarela"/"sandbox" y
> evitan el nombre de la marca; mantenelo así en cualquier cambio.
