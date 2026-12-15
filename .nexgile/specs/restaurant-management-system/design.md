# Design: Restaurant Management System

## Overview

A restaurant management web app for restaurant staff on the restaurant network: a Python FastAPI API, a React + TypeScript + Tailwind CSS web app, and a local MySQL database. Release 1 covers sign-in and roles, tables, reservations, menu, orders and kitchen display, billing with GST, stock and suppliers, shifts, customers, the management dashboard and reports, and application settings.

The app runs on one computer in the restaurant. The API serves the built web app and the REST API on one port, so every device on the network opens the same address. All data lives in MySQL on that computer; the app does not work offline.

## Architecture

```mermaid
flowchart LR
  Browser[Desktop and tablet browsers] -->|HTTP on the restaurant network| Web[FastAPI app]
  Web -->|serves built files| React[React web app]
  Web -->|SQLAlchemy| DB[(MySQL database)]
  Web -->|polls every 2 seconds| Kitchen[Kitchen display and waiter order screen]
```

- **Backend**: Python 3.12, FastAPI, SQLAlchemy 2, Alembic migrations, Pydantic v2, PyMySQL. JWT bearer tokens signed with a secret from the environment, passwords hashed with bcrypt.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router. The Vite dev server proxies `/api` to the API and listens on `127.0.0.1`.
- **Database**: MySQL 8, started locally by `docker compose` for development and tests. Tests start their own throwaway MySQL container with Testcontainers and apply the migrations to it.
- **Real-time updates**: the Kitchen display and the waiter's order screen poll `GET /api/orders/kitchen` every 2 seconds; the Management dashboard and reports poll every 30 seconds. This keeps order actions under 1 second and reports under 3 seconds without a WebSocket server.
- **Single port**: in production the FastAPI app serves the built React files from `frontend/dist` and answers `/api/*`; `/api/health` returns `{"status":"ok"}`.

## Components and Interfaces

### Authentication and roles

- `POST /api/auth/login` body `{ "username": string, "password": string }` → `200 { "token": string, "user": { "id": number, "name": string, "username": string, "role": "owner" | "manager" | "receptionist" | "waiter" | "kitchen" | "cashier" } }`; wrong credentials → `401 { "detail": "Invalid username or password" }`.
- `POST /api/auth/logout` → `204`.
- `GET /api/auth/me` → the signed-in user.
- Every other endpoint requires `Authorization: Bearer <token>`; a missing or expired token → `401 { "detail": "Sign in required" }`.
- Role checks return `403 { "detail": "You do not have access to this screen" }` for screens a role may not open, and `403 { "detail": "Only a manager or the owner can change prices and GST rates" }` for price or GST changes by a waiter or kitchen staff member.

| Screen | Owner | Manager | Receptionist | Waiter | Kitchen | Cashier |
|---|---|---|---|---|---|---|
| Management dashboard, Reports | yes | yes | no | no | no | no |
| Tables | yes | yes | yes | yes | no | yes |
| Reservations, Customers | yes | yes | yes | no | no | no |
| Menu | yes | yes | read | read | read | read |
| Order screen | yes | yes | no | yes | no | no |
| Kitchen display | yes | yes | no | no | yes | no |
| Billing | yes | yes | no | no | no | yes |
| Stock, Suppliers | yes | yes | no | no | no | no |
| Shifts | yes | yes | own | own | own | own |
| Settings | yes | no | no | no | no | no |

### Tables

- `GET /api/tables` → `[{ "id", "number", "seats", "status": "free" | "reserved" | "seated" }]`.
- `POST /api/tables/{id}/seat` → `200` table with status `seated`; if already seated → `409 { "detail": "This table is already seated" }`.
- `POST /api/tables/{id}/free` → `200` table with status `free`.
- Closing an order sets its table to `free`.

### Reservations and customers

- `GET /api/reservations?date=YYYY-MM-DD` → reservations with `id`, `customerName`, `phone`, `partySize`, `time`, `tableId`, `tableNumber`, `status` (`booked`, `seated`, `cancelled`, `no-show`), `visits`.
- `GET /api/tables/free?date=YYYY-MM-DD&time=HH:MM` → free tables at that time.
- `POST /api/reservations` body `{ "customerName", "phone", "partySize", "time", "tableId" }` → `201` reservation as `booked`; if the table is seated or booked at that time → `409 { "detail": "This table is not free at that time" }`. Saving creates a customer with visit count 1 for a new phone, or adds 1 to an existing customer's visit count.
- `POST /api/reservations/{id}/seat` → reservation and table set to `seated`.
- `POST /api/reservations/{id}/no-show` → allowed only 15 minutes after the reservation time; sets reservation `no-show` and table `free`; otherwise `409 { "detail": "No-show is available 15 minutes after the reservation time" }`.
- `POST /api/reservations/{id}/cancel` → reservation `cancelled`, table `free`.
- `GET /api/customers?search=` → customers with `id`, `name`, `phone`, `visits`.

### Menu

- `GET /api/menu?category=` → dishes with `id`, `name`, `category`, `price`, `gstRate`, `available`, `recipe: [{ "stockItemId", "quantity" }]`.
- `POST /api/menu` and `PUT /api/menu/{id}` body `{ "name", "category", "price", "gstRate", "available", "recipe" }` → `201`/`200` dish. Empty name or price not greater than zero → `422 { "detail": "Enter a dish name and a price greater than zero" }`. Price or GST change by a waiter or kitchen staff member → `403` with the price message above.
- `PATCH /api/menu/{id}/availability` body `{ "available": boolean }` → `200` dish.

### Orders and kitchen display

- `GET /api/orders/table/{tableId}` → the open order for the table, or `404`.
- `POST /api/orders` body `{ "tableId", "items": [{ "menuItemId", "quantity" }] }` → `201` order `{ "id", "tableId", "tableNumber", "status": "open", "items": [{ "id", "menuItemId", "name", "quantity", "price", "status": "pending" | "started" | "ready" }], "total" }`. Empty items → `422 { "detail": "Add at least one dish to the order" }`.
- `PUT /api/orders/{id}` body `{ "items": [{ "menuItemId", "quantity" }] }` → `200` updated order.
- `POST /api/orders/{id}/close` → `200` order with status `closed`; the table becomes `free`.
- `GET /api/orders/kitchen` → open orders oldest first, each with table number and items.
- `PATCH /api/orders/{id}/items/{itemId}` body `{ "status": "started" | "ready" }` → `200` item.

### Billing

- `GET /api/bills/pending` → closed orders with no paid bill: `id`, `tableNumber`, `total`.
- `POST /api/bills` body `{ "orderId" }` → `201` bill `{ "id", "orderId", "tableNumber", "lines": [{ "name", "quantity", "price", "gstRate", "gstAmount" }], "subtotal", "gst", "total", "status": "open" | "paid" | "void" }`. GST per line is `price × quantity × gstRate / 100`; a GST-exempt dish has `gstRate` 0 and adds no GST.
- `POST /api/bills/{id}/pay` → `200` bill `paid`; records the sale and reduces each recipe stock item by `quantity × recipe quantity`.
- `POST /api/bills/{id}/void` → `200` bill `void`; a paid bill → `409 { "detail": "A paid bill cannot be voided" }`.
- `GET /api/bills/{id}` → the bill for the print view.

### Stock and suppliers

- `GET /api/stock` → items with `id`, `name`, `unit`, `quantity`, `reorderLevel`, `supplierId`, `supplierName`, `status` (`in stock`, `low`, `out`).
- `POST /api/stock/deliveries` body `{ "supplierId", "items": [{ "stockItemId", "quantity" }], "shortOrWrong": boolean, "difference": string }` → `201`; adds quantities and flags the supplier when `shortOrWrong` is true.
- `POST /api/stock/counts` body `{ "items": [{ "stockItemId", "countedQuantity" }] }` → `200` with the difference per item and the saved counted quantity.
- `GET /api/suppliers` → suppliers with `id`, `name`, `contact`, `itemsSupplied`, `status` (`active` | `inactive`), `flagged`.
- `POST /api/suppliers` and `PUT /api/suppliers/{id}` body `{ "name", "contact", "itemsSupplied", "status" }` → `201`/`200`.

### Shifts

- `GET /api/shifts?week=YYYY-MM-DD` → shifts with `id`, `staffId`, `staffName`, `role`, `start`, `end`, `status` (`planned`, `started`, `ended`), `published`.
- `POST /api/shifts` body `{ "staffId", "role", "start", "end" }` → `201` shift as `planned`.
- `POST /api/shifts/publish` body `{ "week": "YYYY-MM-DD" }` → `200`; makes the week's shifts visible to staff.
- `GET /api/shifts/mine` → the signed-in staff member's published shifts.
- `POST /api/shifts/{id}/start` and `POST /api/shifts/{id}/end` → `200` shift with recorded start or end time.
- `POST /api/shifts/{id}/swap` body `{ "staffId" }` → `200` shift moved to that staff member.
- `GET /api/shifts/hours?week=YYYY-MM-DD` → per staff member `rotaHours` and `workedHours`.

### Dashboard and reports

- `GET /api/dashboard` → today's `orders`, `revenue`, `averageKitchenTime`, `tableTurnover`, `lowStockCount`, `staffHoursWorked`, each with `baseline` (average of the first four weeks) and `lastWeek` (same period last week).
- `GET /api/reports/daily?date=YYYY-MM-DD` → `bills`, `subtotal`, `gst`, `totalRevenue`.
- `GET /api/reports/period?period=week|month&date=YYYY-MM-DD` → sales and stock figures for the selected week or month.

### Settings

- `GET /api/settings` → `{ "restaurantName", "gstRates": [number], "staff": [{ "id", "name", "username", "role" }] }`.
- `PUT /api/settings` body `{ "restaurantName", "gstRates" }` → `200`.
- `POST /api/staff` body `{ "name", "username", "password", "role" }` → `201` staff account.
- `PATCH /api/staff/{id}` body `{ "role" }` → `200`; the new role applies at the staff member's next sign-in.
- Any non-owner call to `/api/settings` or `/api/staff` → `403 { "detail": "You do not have access to this screen" }`.

## Data Models

MySQL tables, created by Alembic migrations:

- `users`: id, name, username (unique), password_hash, role, active.
- `settings`: id, restaurant_name, gst_rates (JSON).
- `tables`: id, number (unique), seats, status.
- `customers`: id, name, phone (unique), visits.
- `reservations`: id, customer_id, customer_name, phone, party_size, time, table_id, status.
- `menu_items`: id, name, category, price (DECIMAL 10,2), gst_rate (DECIMAL 5,2), available.
- `recipe_items`: id, menu_item_id, stock_item_id, quantity.
- `suppliers`: id, name, contact, items_supplied, status, flagged.
- `stock_items`: id, name, unit, quantity (DECIMAL 12,3), reorder_level, supplier_id.
- `stock_movements`: id, stock_item_id, change, reason (`delivery`, `sale`, `count`), created_at.
- `orders`: id, table_id, status, created_at, closed_at.
- `order_items`: id, order_id, menu_item_id, name, quantity, price, status.
- `bills`: id, order_id, subtotal, gst, total, status, created_at, paid_at.
- `bill_lines`: id, bill_id, name, quantity, price, gst_rate, gst_amount.
- `shifts`: id, staff_id, role, start, end, status, started_at, ended_at, published, week_start.
- `baselines`: id, metric, value, computed_at.

Retention: bills are kept for 7 years; reservations, shifts and customers for 2 years; orders are kept with their bills. A scheduled cleanup job removes records older than their retention period.

## Error Handling

- Validation errors return `422` with a `detail` message the screen shows as written in the requirements.
- Business-rule conflicts return `409` with the exact message from the requirements (already seated, table not free, paid bill cannot be voided, no-show too early).
- Permission errors return `403` with the exact message from the requirements.
- Unexpected errors return `500 { "detail": "Something went wrong" }` and are written to the API log with the request path and user id.
- The web app shows a banner "The app needs the restaurant network" when a request fails because the network is unavailable, and keeps the last screen visible.

## Testing Strategy

- Backend: pytest with FastAPI `TestClient` against a throwaway MySQL container started by Testcontainers; migrations applied to it; each test file covers one API area and the criteria it names.
- Frontend: Vitest with React Testing Library for screen logic and components.
- End-to-end: Playwright journeys in `e2e/`, run through `run_journeys` against the running app.
- Performance checks: a backend test seeds 40,000 orders and asserts order endpoints answer within 1 second and report endpoints within 3 seconds with 20 concurrent requests.

## Build and run

Install: npm install
Test: npm test
Run locally: yes
Dev: npm run dev
Port variable: PORT
Health path: /api/health
Devices: both
Deploy: ssh-docker

`npm install` installs the root, `frontend` and `backend` packages. `npm run dev` starts MySQL with `docker compose up -d --wait`, runs the migrations and seed, then starts the API and the Vite dev server; Vite listens on `127.0.0.1` at the port in `PORT` and proxies `/api` to the API. `npm test` runs the backend pytest suite and the frontend Vitest suite once and exits.

## Test logins

- Owner: username `owner`, password `owner123`
- Manager: username `manager`, password `manager123`
- Receptionist: username `reception`, password `reception123`
- Waiter: username `waiter`, password `waiter123`
- Kitchen staff: username `kitchen`, password `kitchen123`
- Cashier: username `cashier`, password `cashier123`

The seed script creates these logins only when the database has no users and never when `NODE_ENV` is `production`. In production the first owner account is created from `FIRST_OWNER_USERNAME` and `FIRST_OWNER_PASSWORD` after the migrations when both are set and no user exists.

## Look and feel

A clean, modern restaurant operations style: warm white surfaces, deep green primary actions, clear status colours, and a compact layout that works on a tablet at the pass and on a desktop in the office.

- Background: #F7F6F2
- Surface: #FFFFFF
- Text: #1C1F1D
- Muted text: #5B625D
- Primary: #1F6F54
- Text on primary: #FFFFFF
- Success: #1E7B45
- Error: #B42318
- Warning: #B54708
- Border: #D9DDD8
- Font: Inter, system-ui, sans-serif
- Spacing: 8px
- Corner radius: 10px

Buttons are 44 px tall with 12 px horizontal padding, the primary button filled with Primary and white text, secondary buttons white with a Border outline. Hover darkens the fill by 10%, focus shows a 2 px Primary ring, pressed darkens by 15%, and disabled is 40% opacity with no pointer. Fields are 44 px tall, white with a 1 px Border, a Muted text label above, and the same focus ring. Lists are white cards with 1 px Border and 12 px padding; status is shown as a small pill using Success, Warning or Error with white text.

### Screens

- **Sign in**: centred card on the Background with the restaurant name, username and password fields and a full-width Sign in button. On a phone the card fills the width with 16 px margins.
- **App shell**: a top header with the restaurant name, the signed-in name and role, and Sign out; a left sidebar of the screens the role may open on desktop, and a bottom tab bar on a phone. The content area scrolls.
- **Tables**: a grid of table cards, each showing number, seats and a status pill, with a status filter row above. On a phone two cards per row; on desktop four to six. Clicking a free table shows Seat; clicking a seated table opens the order screen.
- **Reservations**: a date picker and a list of the day's reservations with name, phone, party size, time, table and status, each row with Seat, No-show or Cancel as allowed. A New reservation panel shows free tables for the chosen date and time. On a phone the list is stacked cards.
- **Customers**: a search field above a list of name, phone and visits.
- **Menu**: category filter chips above a list of dishes with name, category, price, GST rate and an availability toggle; Add dish opens a form with recipe quantities. On a phone the list is stacked cards.
- **Order screen**: the table number and status at the top, a menu picker on the left (categories and dish buttons) and the order ticket on the right with quantity steppers, total, Send to kitchen and Close order. On a phone the menu picker is a full-width list and the ticket is a bottom sheet.
- **Kitchen display**: columns of order tickets, oldest first, each with table number and dish rows with Start and Ready buttons; a phone shows one column.
- **Billing**: a list of closed orders awaiting payment on the left and the selected bill on the right with lines, subtotal, GST and total, plus Print bill, Mark paid and Void. On a phone the bill opens as a full screen.
- **Stock**: a list of stock items with quantity, reorder level, supplier and status pill, an items-to-order section at the top, and Record delivery and Stock count buttons opening forms.
- **Suppliers**: a list of suppliers with name, contact, items supplied, status and a flagged marker, with Add supplier and Edit.
- **Shifts**: a week picker and a rota grid by day and staff member with role, start, end and status; Publish rota, Swap and Hours worked. Staff see only their own published shifts with Start and End buttons.
- **Management dashboard**: a row of metric cards (orders, revenue, average kitchen time, table turnover, low stock, staff hours) each showing today's value, the baseline and last week, with a small bar comparison; below, links to the Daily sales report and the Weekly and monthly report with period pickers.
- **Settings**: the restaurant name field, GST rate list and staff accounts table with role selectors and Add staff.

## Assumptions

- The restaurant's local time zone is the server's time zone; all times are stored and shown in it.
- The first-weeks baseline is computed from the first four weeks of recorded data and refreshed nightly.
- The kitchen display and order screen poll every 2 seconds; the dashboard and reports poll every 30 seconds.
- The app is served on one port by FastAPI in production; the Vite dev server proxies `/api` during development.
- Backups run every 15 minutes during service hours through a scheduled `mysqldump` job on the restaurant computer.
