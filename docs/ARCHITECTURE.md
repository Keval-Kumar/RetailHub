# RetailHub Architecture

## High-level architecture

```mermaid
flowchart TB
    User[Customer or Administrator]
    Browser[Web Browser]
    React[React + Vite SPA\nRender Static Site]
    API[Spring Boot REST API\nJava 17 / Docker / Render]
    Security[Spring Security\nJWT / Roles / BCrypt]
    JPA[Spring Data JPA / Hibernate]
    DB[(Neon PostgreSQL 18)]

    User --> Browser
    Browser --> React
    React -->|HTTPS requests / JSON| API
    API --> Security
    Security --> JPA
    JPA -->|JDBC| DB
```

## Responsibilities

### Frontend

The React application renders the customer storefront and administrator screens. React Router handles client-side navigation. The frontend reads its API base URL from `VITE_API_BASE_URL` at build time.

### Backend

The Spring Boot application exposes REST endpoints for authentication, product browsing, cart operations, customer orders and administrator operations. Spring Security validates bearer JWTs and applies role-based access rules. Services handle application logic, while repositories use Spring Data JPA/Hibernate to access PostgreSQL.

### Database

Neon hosts the PostgreSQL database. The backend connects using a JDBC URL and database role supplied through environment variables. The database is separate from the Render backend container, so application container replacement does not replace the database.

## Request flow

1. The browser loads the React static site over HTTPS.
2. The React application sends API requests to the Spring Boot service.
3. Public product browsing and authentication requests are handled without a bearer token.
4. Protected requests include `Authorization: Bearer <accessToken>`.
5. Spring Security validates the JWT and checks authorities for protected routes.
6. Controllers call services, which use repositories to read or update PostgreSQL.
7. The backend returns JSON responses to the frontend.

## Deployment topology

- Frontend: Render Static Site.
- Backend: Render Docker Web Service.
- Database: Neon PostgreSQL.
- Source control: GitHub repository `Keval-Kumar/RetailHub`.

The Render backend uses a free instance at present. Free instances may spin down after inactivity and experience a wake-up delay.
