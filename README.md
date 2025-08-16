# Express MVC E-commerce (MySQL)

Tiny e-commerce/service backend in **Node.js + Express + MySQL** with MVC structure, JWT (access+refresh), Zod validation, RBAC, idempotency, pagination, rate limiting, and CI.

## Quick Start

```bash
cp .env.example .env
npm install
# Create DB schema
export MYSQL_HOST=127.0.0.1 MYSQL_PORT=3306 MYSQL_USER=root MYSQL_PASSWORD= YOUR_DB_PASS MYSQL_DATABASE=ecommerce_db
npm run db:migrate
npm run db:seed
npm run dev
```

### Endpoints

- **Auth**
  - `POST /auth/register` – `{ email, password, role? }`
  - `POST /auth/login` – `{ email, password }` → `{ accessToken, refreshToken }`
  - `POST /auth/refresh` – `{ token }` → rotate tokens
  - `POST /auth/me` – Bearer access token
- **Products**
  - `POST /products` (admin)
  - `GET /products?page=1&limit=20&search=...`
  - `GET /products/:id`
  - `PATCH /products/:id` (admin)
  - `DELETE /products/:id` (admin)
- **Orders**
  - `POST /orders` (customer) with `Idempotency-Key` header
  - `GET /orders` – current user; admin sees all; `?status=PAID`
  - `GET /orders/:id`
  - `PATCH /orders/:id/status` (admin)

### Notes

- Money stored in **fils (integer)** to avoid float errors.
- Stock decremented when order is created in **PENDING** inside a transaction.
- Consistent error format: `{ code, message, details }`.
- Rate limit applied to `/auth/*` routes.
- Use `Authorization: Bearer <accessToken>` for secured routes.
