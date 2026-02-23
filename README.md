# Adaptive Inventory Forecasting System

A full-stack web application for intelligent inventory management with AI-powered forecasting, automated purchase orders, and an LLM-based text parser.

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Backend     | Node.js, Express.js               |
| Database    | MySQL + Sequelize ORM             |
| Auth        | JWT + bcrypt                      |
| Frontend    | React 18, Vite, Tailwind CSS      |
| Charts      | Recharts                          |
| Real-time   | Socket.io                         |
| AI/LLM      | OpenAI GPT (or smart mock parser) |

---

## Project Structure

```
Adaptive Inventory Forecasting System/
├── backend/
│   ├── src/
│   │   ├── config/          # DB & JWT config
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # auth, role, logging, error, validate
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # Express routes
│   │   ├── services/        # Business logic
│   │   ├── validators/      # express-validator rules
│   │   └── utils/           # Helpers
│   ├── server.js            # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios API clients
│   │   ├── components/      # Layout + common UI
│   │   ├── context/         # AuthContext
│   │   ├── hooks/           # useFetch, useSocket
│   │   └── pages/           # All page components
│   ├── vite.config.js
│   └── package.json
├── schema.sql               # MySQL schema + seed data
├── postman_collection.json  # API collection
└── README.md
```

---

## Setup & Installation

### Prerequisites

- Node.js v18+
- MySQL 8.0+
- npm or yarn

---

### 1. Database Setup

```bash
mysql -u root -p < schema.sql
```

Or manually:
```sql
CREATE DATABASE inventory_db;
USE inventory_db;
-- then run schema.sql contents
```

---

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DB credentials
npm run dev
```

**`.env` configuration:**
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=
DB_USER=
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
OPENAI_API_KEY=          # Optional — leave blank for mock parser
FORECAST_MOVING_AVG_DAYS=7
CACHE_TTL=300
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App will be available at: `http://localhost:3000`

---

## Default Credentials

| Role  | Email             | Password    |
|-------|-------------------|-------------|
| ADMIN | admin@demo.com    | password123 |
| USER  | user@demo.com     | password123 |

> Note: Seed data passwords use a pre-generated bcrypt hash. If login fails, register a new account and manually update the role in MySQL.

---

## API Reference

### Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

---

### Authentication

| Method | Endpoint                  | Auth | Role  | Description         |
|--------|---------------------------|------|-------|---------------------|
| POST   | /auth/register            | No   | —     | Register new user   |
| POST   | /auth/login               | No   | —     | Login               |
| POST   | /auth/logout              | Yes  | Any   | Logout              |
| GET    | /auth/profile             | Yes  | Any   | Get current user    |
| GET    | /auth/users               | Yes  | ADMIN | List all users      |
| PUT    | /auth/users/:id/role      | Yes  | ADMIN | Update user role    |

---

### Products

| Method | Endpoint                  | Auth | Role  | Description                        |
|--------|---------------------------|------|-------|------------------------------------|
| GET    | /products                 | Yes  | Any   | List all products + latest forecast|
| GET    | /products/:id             | Yes  | Any   | Product details + sales + forecast |
| GET    | /products/low-stock       | Yes  | Any   | Products below reorder threshold   |
| POST   | /products                 | Yes  | ADMIN | Create product                     |
| PUT    | /products/:id             | Yes  | ADMIN | Update product                     |
| DELETE | /products/:id             | Yes  | ADMIN | Delete product                     |

---

### Sales

| Method | Endpoint                  | Auth | Role  | Description                    |
|--------|---------------------------|------|-------|--------------------------------|
| POST   | /sales                    | Yes  | Any   | Record sale + recalc forecast  |
| GET    | /sales                    | Yes  | Any   | List sales (filterable)        |
| GET    | /sales/summary            | Yes  | Any   | Total sales summary            |

**POST /sales body:**
```json
{ "product_id": 1, "quantity": 5, "sale_date": "2025-01-15" }
```

---

### Forecasts

| Method | Endpoint                          | Auth | Role  | Description              |
|--------|-----------------------------------|------|-------|--------------------------|
| GET    | /forecasts                        | Yes  | Any   | Forecasts (date filter)  |
| GET    | /forecasts/latest                 | Yes  | Any   | Latest per product       |
| POST   | /forecasts/trigger/:productId     | Yes  | ADMIN | Recalculate forecast     |

**Query params:** `?start=2025-01-01&end=2025-12-31&productId=1`

---

### Orders

| Method | Endpoint                  | Auth | Role  | Description             |
|--------|---------------------------|------|-------|-------------------------|
| GET    | /orders                   | Yes  | Any   | List orders             |
| POST   | /orders/auto              | Yes  | ADMIN | Auto-create orders      |
| PUT    | /orders/:id/receive       | Yes  | ADMIN | Receive order + restock |
| PUT    | /orders/:id/cancel        | Yes  | ADMIN | Cancel order            |

---

### LLM / AI Parser

| Method | Endpoint     | Auth | Role | Description                        |
|--------|--------------|------|------|------------------------------------|
| POST   | /llm/parse   | Yes  | Any  | Parse unstructured text to JSON    |

**Request:**
```json
{ "text": "We sold 50 laptops at Delhi store on Jan 15, 2025." }
```

**Response:**
```json
{
  "success": true,
  "data": {
    "parsed": {
      "product_name": "laptops",
      "category": "Electronics",
      "quantity": 50,
      "sale_date": "2025-01-15",
      "location": "Delhi store",
      "confidence": 100,
      "source": "mock_parser"
    }
  }
}
```

---

### Logs (Admin only)

| Method | Endpoint  | Auth | Role  | Description       |
|--------|-----------|------|-------|-------------------|
| GET    | /logs     | Yes  | ADMIN | Audit log viewer  |

**Query params:** `?event_type=AUTH&limit=100&start=2025-01-01`

---

## Forecasting Algorithm

Uses a **configurable moving average** over the last N days:

```
forecast_value = (total_quantity_sold in last N days) / N
```

- **N** is configurable via `FORECAST_MOVING_AVG_DAYS` env var (default: 7)
- Forecast is automatically recalculated every time a sale is recorded
- The result is stored with a date range: today → today + N days

---

## Auto Purchase Order Logic

When `POST /orders/auto` is called:
1. Finds all products where `current_stock < reorder_threshold`
2. Skips products that already have a PENDING order
3. Calculates reorder quantity using:
   ```
   quantity = max(forecast × lead_time × 2, threshold - stock + 10)
   ```
4. Sets `expected_arrival_date = today + lead_time_days`

---

## Features

- JWT Authentication with role-based access (ADMIN / USER)
- Password hashing with bcrypt (12 salt rounds)
- Moving average demand forecasting (configurable window)
- Auto purchase order generation for low-stock products
- AI text parser (mock with OpenAI fallback)
- Real-time updates via Socket.io
- In-memory caching for product listings (node-cache)
- Full audit logging of all API requests
- Rate limiting (500 req / 15 min per IP)
- Responsive Tailwind CSS UI with dark charts

---

## Running Tests

```bash
cd backend
npm test
```

---

## Environment Variables Reference

| Variable                   | Default            | Description                        |
|----------------------------|--------------------|------------------------------------|
| PORT                       | 5000               | Server port                        |
| NODE_ENV                   | development        | Environment mode                   |
| DB_HOST                    | localhost          | MySQL host                         |
| DB_PORT                    |                    | MySQL port                         |
| DB_NAME                    |                    | Database name                      |
| DB_USER                    |                    | Database user                      |
| DB_PASSWORD                | —                  | Database password                  |
| JWT_SECRET                 | change_me          | JWT signing secret                 |
| JWT_EXPIRES_IN             | 7d                 | Token expiry                       |
| CLIENT_URL                 | http://localhost:3000 | Allowed CORS origin             |
| OPENAI_API_KEY             | (empty)            | OpenAI key (optional)              |
| FORECAST_MOVING_AVG_DAYS  | 7                   | Moving average window              |
| CACHE_TTL                  | 300                | Cache TTL in seconds               |
