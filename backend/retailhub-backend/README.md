# RetailHub Backend

Spring Boot REST API for the RetailHub e-commerce application.

## Technology

- Java 17
- Spring Boot 4.2.1
- Spring Security
- JWT bearer-token authentication (HS256)
- BCrypt password encoding
- Spring Data JPA and Hibernate
- PostgreSQL
- Maven Wrapper
- Docker multi-stage build

## Requirements

- Java 17.
- PostgreSQL 18 or a compatible PostgreSQL service.

## Configuration

The application reads configuration from environment variables. Do not commit credentials.

| Variable | Purpose |
|---|---|
| `DB_URL` | JDBC URL for PostgreSQL |
| `DB_USERNAME` | Database role |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Base64 HMAC key; must decode to at least 32 bytes |
| `JWT_EXPIRATION_MS` | JWT lifetime in milliseconds; default is 3600000 |
| `DDL_AUTO` | Hibernate schema mode; choose deliberately for the target environment |
| `APP_CORS_ALLOWED_ORIGINS` | Comma-separated allowed browser origins |
| `PORT` | HTTP port; defaults to 8080 when not supplied |
| `SHOW_SQL` | SQL logging; default false |
| `FORMAT_SQL` | SQL formatting; default false |

Example local JDBC URL:

```text
jdbc:postgresql://localhost:5432/retailhub_db
```

For a hosted PostgreSQL service, use the provider's JDBC-compatible URL and required TLS parameters. The application deployment currently uses a pooled Neon endpoint with `sslmode=require`.

## Run locally

From this directory:

```powershell
.\mvnw.cmd spring-boot:run
```

Default local URL: `http://localhost:8080`.

Compile:

```powershell
.\mvnw.cmd compile
```

## Docker

Build from the repository root:

```powershell
docker build -t retailhub-backend:1.0.0 ./backend/retailhub-backend
```

Run the container with the required environment variables supplied securely by your local environment or a git-ignored environment file. Do not bake credentials into the image or Dockerfile. The database runs separately from this container.

The image uses a multi-stage build and runs the application as a non-root user.

## Security

- Registration and login are public endpoints.
- Product browsing GET endpoints are public.
- `/api/admin/**` requires the `ADMIN` role.
- Other API requests require authentication unless separately permitted.
- Protected requests use `Authorization: Bearer <accessToken>`.
- Passwords are encoded using BCrypt.
- JWT secret material is loaded from `JWT_SECRET` through application configuration.
- CORS allowed origins are configured through `APP_CORS_ALLOWED_ORIGINS`.

See `../../docs/API.md` for the endpoint reference.
