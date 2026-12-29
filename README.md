# RetailHub — Full-Stack E-Commerce Application

RetailHub is a full-stack e-commerce demonstration application for browsing retail products, managing a shopping cart, placing Cash on Delivery (COD) orders, and administering products and customer orders.

**Live application:** https://retailhub-frontend.onrender.com/
**Backend service:** https://retailhub-backend-ox90.onrender.com
**GitHub repository:** https://github.com/Keval-Kumar/RetailHub

> RetailHub is a portfolio and learning project. Its current free hosting configuration is suitable for demonstrations, not a high-availability commercial store.

## Features

### Customer

- Customer registration and login.
- Browse and search active products and product categories.
- Add products to a cart, update quantities, remove items, and clear the cart.
- Cart data is persisted through the backend.
- Place orders using Cash on Delivery.
- View personal order history and individual order details.

### Administrator

- Administrator authentication and role-protected administration APIs.
- View products, create products, update product details and stock, and deactivate products.
- View customer orders and update order delivery status.

## Technology stack

| Layer             | Technology                                                   |
| ----------------- | ------------------------------------------------------------ |
| Frontend          | React, JavaScript, Vite, CSS, React Router                   |
| Backend           | Java 17, Spring Boot 4.2.1                                   |
| API               | Spring Boot REST controllers, JSON, HTTP                     |
| Security          | Spring Security, JWT (HS256), BCrypt                         |
| Persistence       | Spring Data JPA, Hibernate                                   |
| Database          | PostgreSQL 18 (hosted on Neon)                               |
| Backend packaging | Maven Wrapper, Docker multi-stage build                      |
| Frontend build    | npm, Vite                                                    |
| Hosting           | Render (frontend static site and backend Docker web service) |

## Architecture

```mermaid
flowchart TB
    Browser[Customer / Administrator Browser]
    Frontend[React + Vite Frontend\nRender Static Site]
    Backend[Spring Boot REST API\nDocker Web Service on Render]
    Database[(Neon PostgreSQL)]

    Browser -->|HTTPS| Frontend
    Frontend -->|HTTPS REST / JSON\nBearer JWT for protected APIs| Backend
    Backend -->|JDBC / Spring Data JPA| Database
```

A more detailed diagram is available in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Repository structure

```text
RetailHub/
├── frontend/
│   ├── public/
│   │   ├── robots.txt
│   │   ├── sitemap.xml
│   │   └── google-site-verification HTML file
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── backend/
│   └── retailhub-backend/
│       ├── src/main/java/com/retailhub/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── repository/
│       │   └── service/
│       ├── Dockerfile
│       ├── .dockerignore
│       ├── pom.xml
│       ├── mvnw
│       └── mvnw.cmd
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── DATABASE-BACKUP.md
│   └── screenshots/
├── README.md
└── .gitignore
```

## Prerequisites for local development

- Java 17.
- Node.js and npm.
- PostgreSQL 18, or access to a compatible PostgreSQL database.
- Git.
- Docker Desktop (only if running the backend as a container).

## Run locally

### 1. Configure the database

Create a PostgreSQL database named `retailhub_db` and a database role with the required permissions. Configure the backend environment variables before starting Spring Boot.

### 2. Start the backend

Open PowerShell in `backend/retailhub-backend` and configure:

| Variable                   | Purpose                         | Example for local development                                                                                           |
| -------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `DB_URL`                   | JDBC database URL               | `jdbc:postgresql://localhost:5432/retailhub_db`                                                                         |
| `DB_USERNAME`              | Database role                   | Your local PostgreSQL role                                                                                              |
| `DB_PASSWORD`              | Database password               | Set privately in your environment                                                                                       |
| `JWT_SECRET`               | Base64-encoded HMAC signing key | Generate at least 32 random bytes, then Base64-encode them                                                              |
| `JWT_EXPIRATION_MS`        | Token lifetime in milliseconds  | `3600000` (default)                                                                                                     |
| `DDL_AUTO`                 | Hibernate schema behaviour      | `update` for a disposable local development database; use `validate` for the deployed database after schema preparation |
| `APP_CORS_ALLOWED_ORIGINS` | Allowed frontend origins        | `http://localhost:5173`                                                                                                 |
| `PORT`                     | HTTP listening port             | `8080` locally; hosting platforms may supply their own value                                                            |
| `SHOW_SQL`                 | Hibernate SQL logging           | `false`                                                                                                                 |
| `FORMAT_SQL`               | SQL formatting                  | `false`                                                                                                                 |

The JWT secret must be valid Base64 and decode to at least 32 bytes. Never copy a production secret into source code or commit it to Git.

Start the backend:

```powershell
.\mvnw.cmd spring-boot:run
```

The default local backend address is `http://localhost:8080`.

### 3. Start the frontend

Open another terminal in `frontend`:

```powershell
npm ci
```

Create a local `.env` file if needed:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start Vite:

```powershell
npm run dev
```

The default local frontend address is `http://localhost:5173`.

### 4. Validate the application

Frontend lint:

```powershell
npm run lint
```

Frontend production build:

```powershell
npm run build
```

Backend compilation:

```powershell
.\mvnw.cmd compile
```

## API documentation

The API reference, including endpoint paths, required roles and request DTO fields, is in [`docs/API.md`](docs/API.md).

The production API base URL is:

```text
https://retailhub-backend-ox90.onrender.com/api
```

Protected requests use the bearer token returned by the authentication endpoints:

```http
Authorization: Bearer <accessToken>
```

## Docker

The backend uses a multi-stage Dockerfile: Maven builds the executable Spring Boot JAR, then a smaller Java 17 runtime image runs it as a non-root user.

Build from the repository root:

```powershell
docker build -t retailhub-backend:1.0.0 ./backend/retailhub-backend
```

The container listens on port `8080` by default. It requires the database and JWT environment variables at runtime; the database runs separately from the backend container.

See [`backend/retailhub-backend/README.md`](backend/retailhub-backend/README.md) for more details.

## Deployment

The current deployment uses:

- Render Static Site for the React frontend.
- Render Docker Web Service for the Spring Boot backend.
- Neon PostgreSQL for persistent relational data.

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the deployment layout and environment-variable checklist.

The free Render backend may spin down after inactivity and take time to start on the next request. This is a hosting-tier limitation, not an application feature.

## Security notes

- User passwords are encoded using BCrypt before storage.
- API authentication uses signed JWT bearer tokens with HS256.
- Administrator API paths require the `ADMIN` role.
- Public product GET endpoints and registration/login are permitted without a token.
- Database credentials and JWT signing keys are supplied through environment variables.
- The frontend stores its access token in browser `sessionStorage` in the current implementation. This is a known security trade-off; a future hardening option is an appropriately configured `HttpOnly`, `Secure`, `SameSite` cookie design with CSRF protections.
- CORS is configured from `APP_CORS_ALLOWED_ORIGINS`.

## Search visibility

The frontend includes a Google Search Console verification file, `robots.txt`, `sitemap.xml`, site metadata and route-specific metadata. The sitemap currently lists the homepage. Google Search Console ownership has been verified and the sitemap submitted. Sitemap submission and URL inspection do not guarantee that Google will index the page.

## Payment scope

RetailHub currently supports Cash on Delivery. Online payment gateway integration is not implemented.

## Database backup and recovery

See [`docs/DATABASE-BACKUP.md`](docs/DATABASE-BACKUP.md). Keep backup files outside the Git repository and test restores in a separate database or branch before relying on them for recovery.

## Project status

The core customer and administrator workflows have been deployed and manually tested. The project is maintained as a demonstration and learning application; production-scale reliability, monitoring, high availability and a formal security assessment are outside the current scope.

## Application Screenshots

### Customer Storefront

![RetailHub Homepage](docs/screenshots/01-homepage.png)

### Product Catalogue

![Product View](docs/screenshots/02-product-view.png)

### Shopping Cart

![Shopping Cart](docs/screenshots/03-shopping-cart.png)

### Customer Orders

![Customer Orders](docs/screenshots/04-customer-orders.png)

### Administrator Dashboard

![Admin Dashboard](docs/screenshots/05-admin-dashboard.png)
