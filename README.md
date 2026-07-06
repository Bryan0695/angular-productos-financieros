# Prueba Técnica Frontend Angular — Productos Financieros (Banco)

Aplicación Angular 16 (standalone components) que consume una API local de productos
financieros, cumpliendo el listado, búsqueda, paginación, creación, edición y eliminación
de productos, con validaciones de formulario y manejo centralizado de errores.

## Stack

- Angular 16 (standalone components)
- TypeScript
- Jest (unit testing)
- SCSS puro (sin frameworks de UI/CSS)

## Requisitos previos

- Node.js 18+
- npm 9+

## 1. Levantar el backend (API local)

El backend es un proyecto Node.js/Express independiente, provisto para esta prueba.

```bash
cd repo-interview-main
npm install
npm run start:dev
```

Queda disponible en `http://localhost:3002`.

Endpoints principales:

| Acción | Método | Endpoint |
|---|---|---|
| Listar productos | GET | `/bp/products` |
| Crear producto | POST | `/bp/products` |
| Actualizar producto | PUT | `/bp/products/:id` |
| Eliminar producto | DELETE | `/bp/products/:id` |
| Verificar existencia de ID | GET | `/bp/products/verification/:id` |

> Nota: el backend guarda los datos **en memoria**. Al reiniciarlo, el listado vuelve a
> quedar vacío (o con el seed inicial, según el estado del repo entregado).

## 2. Levantar el frontend

En otra terminal, desde la raíz de este proyecto:

```bash
npm install
npm start
```

La app queda disponible en `http://localhost:4200`.

`npm start` usa un proxy (`proxy.conf.json`) que redirige las peticiones `/bp/*` hacia
`http://localhost:3002`, evitando problemas de CORS sin tener que tocar el backend.

Rutas de la aplicación:

- `/products` — listado, búsqueda y paginación
- `/products/new` — formulario de creación
- `/products/:id/edit` — formulario de edición (ID deshabilitado)

## 3. Correr los tests y ver la cobertura

```bash
npm run test:coverage
```

Esto ejecuta la suite completa con Jest y genera un reporte de cobertura en consola y en
`coverage/lcov-report/index.html` (ábrelo en el navegador para ver el detalle por archivo).

Umbral configurado: **≥70%** en statements, branches, functions y lines.

Resultado actual de referencia:

| Métrica | % |
|---|---|
| Statements | 82.77% |
| Branches | 79.10% |
| Functions | 85.52% |
| Lines | 82.80% |

Para correr los tests sin el reporte de cobertura (más rápido, útil en desarrollo):

```bash
npm test
```

## Funcionalidades implementadas

- **F1** Listado de productos financieros
- **F2** Búsqueda por texto (client-side, sobre los productos ya cargados)
- **F3** Contador de resultados + selector de cantidad a mostrar (5/10/20)
- **F4** Alta de producto (formulario con validaciones + botón Reiniciar)
- **F5** Edición de producto (mismo formulario reutilizado, ID deshabilitado)
- **F6** Eliminación de producto con modal de confirmación

### Validaciones del formulario

| Campo | Regla |
|---|---|
| ID | Requerido, 3–10 caracteres, validación asíncrona de no-existencia contra el backend |
| Nombre | Requerido, 5–100 caracteres |
| Descripción | Requerido, 10–200 caracteres |
| Logo | Requerido (con fallback visual a avatar de iniciales si la URL falla al cargar) |
| Fecha de Liberación | Requerida, debe ser ≥ fecha actual |
| Fecha de Revisión | Requerida, debe ser exactamente un año posterior a la Fecha de Liberación |

### Extras

- Interceptor HTTP centralizado con notificaciones tipo toast para errores de red/servidor.
- Skeleton de precarga mientras se obtiene el listado desde la API.
- Diseño responsive (la tabla usa scroll horizontal propio en anchos reducidos, sin
  desbordar el resto del layout).

## Estructura del proyecto

```
src/app/
├── core/
│   ├── models/product.model.ts
│   ├── services/product.service.ts
│   └── interceptors/error.interceptor.ts
├── shared/
│   ├── validators/
│   │   ├── id-exists.validator.ts
│   │   └── date-one-year-after.validator.ts
│   └── components/
│       ├── skeleton/
│       └── confirm-modal/
└── features/
    └── products/
        ├── product-list/
        ├── product-form/
        └── products.routes.ts
```
