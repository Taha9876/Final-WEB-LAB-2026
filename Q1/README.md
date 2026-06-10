# Enterprise Admin & Analytics Dashboard

React 18 + Vite + React Router + Recharts. Global state via Context API.

## Setup

```powershell
npm install
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`).

## Architecture

- **Global state** (`src/context/DashboardContext.jsx`): `timeRange`, `productsList`, `logisticFilters`, `selectedProductId`, plus regenerated chart data on `timeRange` changes.
- **Routing** (`src/App.jsx`):
  - `/analytics` — main dashboard (KPIs, charts, recent orders)
  - `/products` — grid + live API search
  - `/products/add` — add form (POST `/products/add`)
  - `/products/edit/:id` — edit form (PUT `/products/:id`) — supports deep linking
  - `/ecommerce` — device pie + category bar (reads global products)
  - `/logistics` — hardcoded shipments with cross-page filter

## API endpoints used

| Feature | Method | URL |
|---|---|---|
| Initial Orders | GET | `https://dummyjson.com/products?limit=7` |
| Search Products | GET | `https://dummyjson.com/products/search?q={query}` |
| Add Product | POST | `https://dummyjson.com/products/add` |
| Update Product | PUT | `https://dummyjson.com/products/{id}` |
| Delete Product | DELETE | `https://dummyjson.com/products/{id}` |

## Cross-page synchronization examples

- Click any product title in **Analytics → Recent Orders** → navigates to **Products** with that card highlighted (via `selectedProductId`).
- Switch the **timeline** on Analytics → bar/line charts regenerate; **E-commerce** banner updates accordingly.
- Adding/editing a product calls the API and `upsertProduct` updates the global list, reflected in the Products grid and category insights immediately.
- Click the **Delayed Shipments** KPI on Logistics → table filters to `Delayed` only via `logisticFilters`.
