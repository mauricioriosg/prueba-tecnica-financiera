# PruebaFinaciera — Frontend

SPA de checkout (React 18 + Vite + Redux Toolkit) para la pasarela de pagos Sandbox.
Parte del monorepo **PruebaFinaciera** (backend NestJS hexagonal + Postgres).

## Stack

- React 18, Redux Toolkit, react-hook-form, zod
- Vite 5 + TypeScript
- CSS Modules + design tokens (sin librerías de UI externas)
- Testing: Jest + Testing Library (unit/component), Playwright (e2e)

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `:5173` (proxiea `/api` → `localhost:3000`). |
| `npm run build` | Build de producción en `dist/`. |
| `npm run preview` | Sirve el build localmente. |
| `npm test` | Jest (unit + component). |
| `npm run test:e2e` | Playwright (requiere el stack Docker arriba). |

## Arquitectura

- `src/app/services/api.ts` — cliente HTTP sobre `fetch`, con el helper `apiRequest`
  que parsea errores del backend y rechazos de red.
- `src/app/store/checkout-store.tsx` — store Redux con el estado del checkout
  (`product`, `customer`, `delivery`, `payment`, `quote`, `result`, `error`, `loading`).
- `src/app/models/*` — tipos de dominio (`product`, `checkout`, `api-error`).
- `src/app/pages/*` — `ProductPage`, `CheckoutPage`, `SummaryPage`, `FinalStatusPage`
  (máquina de estados por pasos: `product → checkout → summary → final`).

## Design system

Estilos centralizados en tokens, **sin dependencias externas** de UI:

- `src/app/styles/tokens.css` — paleta, tipografía, radios, espaciado, sombras, motion.
- `src/app/styles/global.css` — reset, `:focus-visible`, shell y utilidades
  (`.stack`, `.row`, `.muted`, `.price-lg`, `.mt-*`).
- `src/app/components/ui/*` — `Button`, `TextField`, `Card`, `Alert`, `Spinner`,
  cada uno con su `.module.css`.
- `Modal` / `Backdrop` / `CardLogos` usan CSS Modules + tokens.

Convención: los componentes de UI son tontos (reciben props + `className`); la lógica
de estado vive en los pages y el store.

## Modelo de errores

El backend responde con `{ code, message }` + HTTP status (ver `ApplicationErrorFilter`).
El frontend lo modela en `ApiError`, un **objeto plano y serializable** (viaja sin
problemas por el middleware de Redux):

```ts
interface ApiError {
  code: string;       // p.ej. CARD_LUHN_INVALID, PRODUCT_OUT_OF_STOCK, NETWORK_ERROR
  message: string;    // mensaje crudo del backend
  statusCode: number; // 0 en errores de red
  isNetwork: boolean;
}
```

`friendlyMessage(error)` traduce códigos conocidos a copy en español; para códigos
desconocidos cae al mensaje crudo. Los rechazos de `fetch` (servidor caído, CORS,
offline) se modelan como `NETWORK_ERROR`.

Códigos mapeados a copy en español:

| Código | Mensaje |
| --- | --- |
| `CARD_LUHN_INVALID` | La tarjeta no es válida. Revisá el número e intentá de nuevo. |
| `PRODUCT_NOT_FOUND` | No encontramos el producto. Recargá la página e intentá otra vez. |
| `PRODUCT_OUT_OF_STOCK` | El producto se agotó y no podemos continuar con la compra. |
| `VALIDATION_ERROR` | Revisá los datos ingresados y volvé a intentar. |
| `NETWORK_ERROR` | No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo. |

## Testing

### Unit / component (Jest)

`npm test` cubre `api`, `api-error` (incluido `friendlyMessage`) y componentes/pages
con Testing Library + jsdom.

### E2E (Playwright)

- `e2e/checkout.spec.ts` — happy path hasta `APPROVED`.
- `e2e/checkout-errors.spec.ts` — `422` Luhn, `DECLINED`, `ERROR`, `409` out-of-stock,
  `NETWORK_ERROR`.

Requisitos: el stack Docker debe estar arriba (backend + Postgres):

```bash
docker compose up -d     # desde la raíz del repo
npm run test:e2e
```

Playwright levanta Vite en `:5173` y proxiea `/api` al backend en Docker. El backend
usa `FakePaymentGateway` (determinista): `4242…`=APPROVED, `4111…`=DECLINED,
`5555…`=ERROR, cualquier no-Luhn = `422`.

> Nota: el caso `PRODUCT_OUT_OF_STOCK` se simula interceptando el POST de checkout con
> `page.route` (devuelve 409). Vaciar el stock real rompería el happy path y dejaría
> estado compartido entre corridas (Postgres persiste).

## Docker (frontend contenedorizado)

El frontend se sirve como imagen multi-stage (build de Node → runtime nginx):

- `Dockerfile` — etapa `build` (`npm ci` + `npm run build`) y etapa `runtime` (nginx).
- `nginx.conf` — sirve `dist/` y proxiea `/api` → `backend:3000` dentro de la red Docker.
  El navegador habla con nginx (mismo origen), así que **no hay problema de CORS**.

Levantar todo el stack (backend + frontend):

```bash
docker compose up --build      # desde la raíz del repo
# Frontend:  http://localhost:8080
# Backend:   http://localhost:3000
```

El servicio `frontend` queda mapeado al host en el puerto `8080` para no chocar con
`npm run dev` (`:5173`).
